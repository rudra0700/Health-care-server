import { prisma } from "../../../../lib/prisma";
import ApiErrors from "../../errors/apiErrors";
import { paginationHelper } from "../../helper/paginationHelper";
import httpStatus from "http-status";
const insertIntoDB = async (user, payload) => {
    const patientData = await prisma.patient.findUniqueOrThrow({
        where: {
            email: user.email,
        },
    });
    const appointmentData = await prisma.appointment.findUniqueOrThrow({
        where: {
            id: payload.appointmentId,
        },
    });
    if (patientData.id !== appointmentData.patientId) {
        throw new ApiErrors(httpStatus.BAD_REQUEST, "This is not your appointment!");
    }
    return await prisma.$transaction(async (tnx) => {
        const result = await tnx.review.create({
            data: {
                appointmentId: appointmentData.id,
                doctorId: appointmentData.doctorId,
                patientId: appointmentData.patientId,
                rating: payload.rating,
                comment: payload.comment,
            },
        });
        const avgRating = await tnx.review.aggregate({
            _avg: {
                rating: true,
            },
            where: {
                doctorId: appointmentData.doctorId,
            },
        });
        await tnx.doctor.update({
            where: {
                id: appointmentData.doctorId,
            },
            data: {
                averageRating: avgRating._avg.rating,
            },
        });
        return result;
    });
};
const getAllFromDB = async (filters, options) => {
    const { limit, page, skip } = paginationHelper(options);
    const { patientEmail, doctorEmail } = filters;
    const andConditions = [];
    if (patientEmail) {
        andConditions.push({
            patient: {
                email: patientEmail,
            },
        });
    }
    if (doctorEmail) {
        andConditions.push({
            doctor: {
                email: doctorEmail,
            },
        });
    }
    const whereConditions = andConditions.length > 0 ? { AND: andConditions } : {};
    const result = await prisma.review.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy: options.sortBy && options.sortOrder
            ? { [options.sortBy]: options.sortOrder }
            : {
                createdAt: "desc",
            },
        include: {
            doctor: true,
            patient: true,
            //appointment: true,
        },
    });
    const total = await prisma.review.count({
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
export const ReviewService = {
    insertIntoDB,
    getAllFromDB,
};
