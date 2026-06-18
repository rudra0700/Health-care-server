import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { IJWTPayload } from "../../types/common";
import { MetaServices } from "./meta.services";

const fetchDashboardMetaData = catchAsync(
  async (req: Request & { user?: IJWTPayload }, res: Response) => {
    const user = req.user;
    const result = await MetaServices.fetchDashboardMetaData(
      user as IJWTPayload,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "prescription created successfully!",
      data: result,
    });
  },
);

export const MetaController = {
  fetchDashboardMetaData,
};
