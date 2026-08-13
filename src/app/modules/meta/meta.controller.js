import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { MetaServices } from "./meta.services";
const fetchDashboardMetaData = catchAsync(async (req, res) => {
    const user = req.user;
    const result = await MetaServices.fetchDashboardMetaData(user);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "prescription created successfully!",
        data: result,
    });
});
export const MetaController = {
    fetchDashboardMetaData,
};
