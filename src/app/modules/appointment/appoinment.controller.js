import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { AppointmentServices } from "./appointment.services";
import { pick } from "../../helper/pick";
import { appointmentFilterableFields } from "./appointment.constant";
import httpStatus from "http-status";
const createAppointment = catchAsync(async (req, res) => {
    const user = req.user;
    const result = await AppointmentServices.createAppointment(user, req.body);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Appoinment created Successfully",
        data: result,
    });
});
const getAllFromDB = catchAsync(async (req, res) => {
    const filters = pick(req.query, appointmentFilterableFields);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await AppointmentServices.getAllFromDB(filters, options);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Appointment retrieval successfully",
        meta: result.meta,
        data: result.data,
    });
});
const getMyAppointment = catchAsync(async (req, res) => {
    const options = pick(req.query, ["page", "limit", "sortBy", "sortOrder"]);
    const fillters = pick(req.query, ["status", "paymentStatus"]);
    const user = req.user;
    const result = await AppointmentServices.getMyAppointment(user, fillters, options);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Appointment fetched successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const updateAppointmentStatus = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const user = req.user;
    const result = await AppointmentServices.updateAppointmentStatus(id, status, user);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Appointment updated successfully!",
        data: result,
    });
});
export const AppointmentController = {
    createAppointment,
    getAllFromDB,
    getMyAppointment,
    updateAppointmentStatus,
};
