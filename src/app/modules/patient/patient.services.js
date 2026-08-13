import { paginationHelper } from "../../helper/paginationHelper";
import { patientSearchableFields } from "./patient.constant";
import { prisma } from "../../../../lib/prisma";
import { UserStatus, } from "../../../../generated/prisma/client";
const getAllFromDB = async (filters, options) => {
    const { limit, page, skip } = paginationHelper(options);
    const { searchTerm, ...filterData } = filters;
    const andConditions = [];
    if (searchTerm) {
        andConditions.push({
            OR: patientSearchableFields.map((field) => ({
                [field]: {
                    contains: searchTerm,
                    mode: "insensitive",
                },
            })),
        });
    }
    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.keys(filterData).map((key) => {
                return {
                    [key]: {
                        equals: filterData[key],
                    },
                };
            }),
        });
    }
    andConditions.push({
        isDeleted: false,
    });
    const whereConditions = andConditions.length > 0 ? { AND: andConditions } : {};
    const result = await prisma.patient.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy: options.sortBy && options.sortOrder
            ? { [options.sortBy]: options.sortOrder }
            : {
                createdAt: "desc",
            },
    });
    const total = await prisma.patient.count({
        where: whereConditions,
    });
    return {
        meta: {
            total,
            page,
            limit,
        },
        data: result,
    };
};
const getByIdFromDB = async (id) => {
    const result = await prisma.patient.findUnique({
        where: {
            id,
            isDeleted: false,
        },
    });
    return result;
};
const softDelete = async (id) => {
    return await prisma.$transaction(async (transactionClient) => {
        const deletedPatient = await transactionClient.patient.update({
            where: { id },
            data: {
                isDeleted: true,
            },
        });
        await transactionClient.user.update({
            where: {
                email: deletedPatient.email,
            },
            data: {
                status: UserStatus.DELETED,
            },
        });
        return deletedPatient;
    });
};
// PatientHealthData, MedicalReport, patient
const updateIntoDB = async (user, payload) => {
    const { medicalReports, patientHealthData, ...patientData } = payload;
    const patientInfo = await prisma.patient.findUniqueOrThrow({
        where: {
            email: user.email,
            isDeleted: false,
        },
    });
    return await prisma.$transaction(async (tnx) => {
        await tnx.patient.update({
            where: {
                id: patientInfo.id,
            },
            data: patientData,
        });
        if (patientHealthData) {
            await tnx.patientHealthData.upsert({
                where: {
                    patientId: patientInfo.id,
                },
                update: patientHealthData,
                create: {
                    ...patientHealthData,
                    patientId: patientInfo.id,
                },
            });
        }
        if (medicalReports) {
            await tnx.medicalReport.create({
                data: {
                    ...medicalReports,
                    patientId: patientInfo.id,
                },
            });
        }
        const result = await tnx.patient.findUnique({
            where: {
                id: patientInfo.id,
            },
            include: {
                patientHealthData: true,
                medicalReports: true,
            },
        });
        return result;
    });
};
export const PatientService = {
    getAllFromDB,
    getByIdFromDB,
    softDelete,
    updateIntoDB,
};
