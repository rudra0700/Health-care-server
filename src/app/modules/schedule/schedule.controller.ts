import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { ScheduleService } from "./schedule.services";
import { pick } from "../../helper/pick";
import { IJWTPayload } from "../../types/common";
import httpStatus from "http-status";

const insertIntoDB = catchAsync(async (req: Request, res: Response) => {
  const result = await ScheduleService.inserIntoDB(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Schedule created successfully!",
    data: result,
  });
});

const getByIdFromDB = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ScheduleService.getByIdFromDB(id as string);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Schedule retrieval successfully',
        data: result,
    });
});

const schedulesForDoctor = catchAsync(async (req: Request & {user?: IJWTPayload}, res: Response) => {
  const options = pick(req.query, ["page", "limit", "sortBy", "sortOrder"]);
  const filters = pick(req.query, ["startDateTime", "endDateTime"]);
  const user = req.user

  const result = await ScheduleService.schedulesForDoctor(user as IJWTPayload, filters, options);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Schedule fetched successfully!",
    meta: result.meta,
    data: result.data,
  });
});

const deleteScheduleFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await ScheduleService.deleteScheduleFromDB(
    req.params.id as string,
  );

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
