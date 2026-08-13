import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { ScheduleService } from "./schedule.services";
import { pick } from "../../helper/pick";
import httpStatus from "http-status";
const insertIntoDB = catchAsync(async (req, res) => {
    const result = await ScheduleService.inserIntoDB(req.body);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Schedule created successfully!",
        data: result,
    });
});
const getByIdFromDB = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await ScheduleService.getByIdFromDB(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Schedule retrieval successfully',
        data: result,
    });
});
const schedulesForDoctor = catchAsync(async (req, res) => {
    const options = pick(req.query, ["page", "limit", "sortBy", "sortOrder"]);
    const filters = pick(req.query, ["startDateTime", "endDateTime"]);
    const user = req.user;
    const result = await ScheduleService.schedulesForDoctor(user, filters, options);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Schedule fetched successfully!",
        meta: result.meta,
        data: result.data,
    });
});
const deleteScheduleFromDB = catchAsync(async (req, res) => {
    const result = await ScheduleService.deleteScheduleFromDB(req.params.id);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Schedule deleted successfully!",
        data: result,
    });
});
export const scheduleController = {
    insertIntoDB,
    schedulesForDoctor,
    deleteScheduleFromDB,
    getByIdFromDB,
};
