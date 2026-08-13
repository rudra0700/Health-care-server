import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { fileUploader } from "../../helper/fileUpload";
import { UserRole, UserStatus } from "../../../../generated/prisma/enums";
import { paginationHelper } from "../../helper/paginationHelper";
import { userSearchableFields } from "./user.constant";
import config from "../../../config";
const createPatient = async (req) => {
    if (req.file) {
        const uploadedResult = await fileUploader.uploadToCloudinary(req.file);
        req.body.patient.profilePhoto = uploadedResult?.secure_url;
    }
    const hashedPassword = await bcrypt.hash(req.body.password, Number(config.jwt.salt_round));
    const result = await prisma.$transaction(async (tx) => {
        await tx.user.create({
            data: {
                email: req.body.patient.email,
                password: hashedPassword,
            },
        });
        return await tx.patient.create({
            data: req.body.patient,
        });
    });
    return result;
};
const createAdmin = async (req) => {
    const file = req.file;
    if (file) {
        const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
        req.body.admin.profilePhoto = uploadToCloudinary?.secure_url;
    }
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const userData = {
        email: req.body.admin.email,
        password: hashedPassword,
        role: UserRole.ADMIN,
    };
    const result = await prisma.$transaction(async (transactionClient) => {
        await transactionClient.user.create({
            data: userData,
        });
        const createdAdminData = await transactionClient.admin.create({
            data: req.body.admin,
        });
        return createdAdminData;
    });
    return result;
};
const createDoctor = async (req) => {
    const file = req.file;
    if (file) {
        const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
        req.body.doctor.profilePhoto = uploadToCloudinary?.secure_url;
    }
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const userData = {
        email: req.body.doctor.email,
        password: hashedPassword,
        role: UserRole.DOCTOR,
    };
    // Extract specialties from doctor data
    const { specialties, ...doctorData } = req.body.doctor;
    const result = await prisma.$transaction(async (transactionClient) => {
        // Step 1: Create user
        await transactionClient.user.create({
            data: userData,
        });
        // Step 2: Create doctor
        const createdDoctorData = await transactionClient.doctor.create({
            data: req.body.doctor,
        });
        // Step 3: Create doctor specialties if provided
        if (specialties && Array.isArray(specialties) && specialties.length > 0) {
            // Verify all specialties exist
            const existingSpecialties = await transactionClient.specialties.findMany({
                where: {
                    id: {
                        in: specialties,
                    },
                },
                select: {
                    id: true,
                },
            });
            const existingSpecialtyIds = existingSpecialties.map((s) => s.id);
            const invalidSpecialties = specialties.filter((id) => !existingSpecialtyIds.includes(id));
            if (invalidSpecialties.length > 0) {
                throw new Error(`Invalid specialty IDs: ${invalidSpecialties.join(", ")}`);
            }
            // Create doctor specialties relations
            const doctorSpecialtiesData = specialties.map((specialtyId) => ({
                doctorId: createdDoctorData.id,
                specialitiesId: specialtyId,
            }));
            await transactionClient.doctorSpecialties.createMany({
                data: doctorSpecialtiesData,
            });
        }
        const doctorWithSpecialties = await transactionClient.doctor.findUnique({
            where: {
                id: createdDoctorData.id,
            },
            include: {
                doctorSpecialties: {
                    include: {
                        specialities: true,
                    },
                },
            },
        });
        return doctorWithSpecialties;
    });
    return result;
};
// service function without pick function.
// const getAllUserFromDB = async ({page, limit, searchTerm, sortBy, sortOrder, role, status} : {page: number, limit: number, searchTerm?: any, sortBy?: any, sortOrder?:any, role?: any, status?: any}) => {
//   const pageNumber = page || 1;  // must use default value for page, otherwise wont find data or will face error
//   const limitNumber = limit || 10;  // must use default value for limit, otherwise wont find data or will face error
//   const skip =  (pageNumber - 1) * limitNumber;
//   const result = await prisma.user.findMany({
// pagination
//     skip,
//     take: limitNumber,
//     where: {
//       //search
// if we search like this , this will automatically using AND condition over email and role field for searching.
//       email : {
//         contains : searchTerm,
//         mode: "insensitive"
//       },
//       role : {
//         contains : searchTerm,
//         mode: "insensitive"
//       },
//       // filter
//       role: role,
//       status: status
//     },
//     // sorting
//     orderBy : sortBy && sortOrder ? {
//       [sortBy] : sortOrder
//     } : {
//       createdAt : "asc"
//     }
//   });
//   return result;
// };
const getAllUserFromDB = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = paginationHelper(options);
    const { searchTerm, ...filteringFields } = filter;
    const andConditions = [];
    if (searchTerm) {
        andConditions.push({
            OR: userSearchableFields.map((field) => ({
                [field]: {
                    contains: searchTerm,
                    mode: "insensitive",
                },
            })),
        });
    }
    if (Object.keys(filteringFields).length > 0) {
        andConditions.push({
            AND: Object.keys(filteringFields).map((key) => ({
                [key]: {
                    equals: filteringFields[key],
                },
            })),
        });
    }
    const whereCondtions = andConditions.length > 0
        ? {
            AND: andConditions,
        }
        : {};
    const result = await prisma.user.findMany({
        // pagination
        skip,
        take: limit,
        // searching and filtering
        where: whereCondtions,
        // sorting
        orderBy: {
            [sortBy]: sortOrder,
        },
    });
    const total = await prisma.user.count({
        where: whereCondtions,
    });
    return {
        meta: {
            page,
            limit,
            total,
        },
        data: result,
    };
};
const getMyProfile = async (user) => {
    const userInfo = await prisma.user.findUniqueOrThrow({
        where: {
            email: user.email,
            status: UserStatus.ACTIVE,
        },
        select: {
            id: true,
            email: true,
            needPasswordChange: true,
            role: true,
            status: true,
        },
    });
    let profileData;
    if (userInfo.role === UserRole.PATIENT) {
        profileData = await prisma.patient.findUnique({
            where: {
                email: userInfo.email,
            },
        });
    }
    else if (userInfo.role === UserRole.DOCTOR) {
        profileData = await prisma.doctor.findUnique({
            where: {
                email: userInfo.email,
            },
        });
    }
    else if (userInfo.role === UserRole.ADMIN) {
        profileData = await prisma.admin.findUnique({
            where: {
                email: userInfo.email,
            },
        });
    }
    return {
        ...userInfo,
        ...profileData,
    };
};
const changeProfileStatus = async (id, payload) => {
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            id,
        },
    });
    const updateUserStatus = await prisma.user.update({
        where: {
            id,
        },
        data: payload,
    });
    return updateUserStatus;
};
export const UserServices = {
    createPatient,
    createAdmin,
    createDoctor,
    getAllUserFromDB,
    getMyProfile,
    changeProfileStatus,
};
