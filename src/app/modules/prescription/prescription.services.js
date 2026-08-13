import { AppointmentStatus, PaymentStatus, UserRole, } from "../../../../generated/prisma/client";
import { prisma } from "../../../../lib/prisma";
import ApiErrors from "../../errors/apiErrors";
import { paginationHelper } from "../../helper/paginationHelper";
import httpStatus from "http-status";
const createPrescription = async (user, payload) => {
    const appointmentData = await prisma.appointment.findUniqueOrThrow({
        where: {
            id: payload.appointmentId,
            status: AppointmentStatus.COMPLETED,
            paymentStatus: PaymentStatus.PAID,
        },
        include: {
            doctor: true,
        },
    });
    if (user.role === UserRole.DOCTOR) {
        if (!(user.email === appointmentData.doctor.email))
            throw new ApiErrors(httpStatus.BAD_REQUEST, "This is not your appointment");
    }
    const result = await prisma.prescription.create({
        data: {
            appointmentId: appointmentData.id,
            doctorId: appointmentData.doctorId,
            patientId: appointmentData.patientId,
            instruction: payload.instruction,
            followUpDate: payload.followUpDate || null,
        },
        include: {
            patient: true,
        },
    });
    return result;
};
// get my prescription as a patient
const patientPrescription = async (user, options) => {
    const { limit, page, skip, sortBy, sortOrder } = paginationHelper(options);
    const result = await prisma.prescription.findMany({
        where: {
            patient: {
                email: user.email,
            },
        },
        skip,
        take: limit,
        orderBy: {
            [sortBy]: sortOrder,
        },
        include: {
            doctor: true,
            patient: true,
            appointment: true,
        },
    });
    const total = await prisma.prescription.count({
        where: {
            patient: {
                email: user.email,
            },
        },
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
export const PrescriptionService = {
    createPrescription,
    patientPrescription,
};
