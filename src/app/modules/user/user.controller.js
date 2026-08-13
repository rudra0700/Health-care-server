import catchAsync from "../../shared/catchAsync";
import { UserServices } from "./user.services";
import sendResponse from "../../shared/sendResponse";
import { pick } from "../../helper/pick";
import httpStatus from "http-status";
const createPatient = catchAsync(async (req, res) => {
    const result = await UserServices.createPatient(req);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Patient Created Successfully",
        data: result,
    });
});
const createAdmin = catchAsync(async (req, res) => {
    const result = await UserServices.createAdmin(req);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Admin Created successfuly!",
        data: result,
    });
});
const createDoctor = catchAsync(async (req, res) => {
    const result = await UserServices.createDoctor(req);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Doctor Created successfuly!",
        data: result,
    });
});
// Controller for normal searching, filtering, pagination and sorting
// const getAllUserFromDB = catchAsync(async (req: Request, res: Response) => {
//   const { page, limit, searchTerm, sortBy, sortOrder, role, status } =
//     req.query;
//   const result = await UserServices.getAllUserFromDB({
//     page: Number(page),
//     limit: Number(limit),
//     searchTerm,
//     sortBy,
//     sortOrder,
//   });
//   sendResponse(res, {
//     statusCode: 200,
//     success: true,
//     message: "All Users Retrieved successfully!",
//     data: result,
//   });
// });
// Controller using pick function
const getAllUserFromDB = catchAsync(async (req, res) => {
    // page, limit, sortBy, sortOrder --> pagination and sorting
    // fields, searchTerm --> filtering and searching
    const filter = pick(req.query, ["role", "status", "email", "searchTerm"]);
    const options = pick(req.query, ["page", "limit", "sortBy", "sortOrder"]);
    const result = await UserServices.getAllUserFromDB(filter, options);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "All Users Retrieved successfuly!",
        meta: result.meta,
        data: result.data,
    });
});
const getMyProfile = catchAsync(async (req, res) => {
    const user = req.user;
    const result = await UserServices.getMyProfile(user);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "My profile data fetched!",
        data: result,
    });
});
const changeProfileStatus = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await UserServices.changeProfileStatus(id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Users profile status changed!",
        data: result,
    });
});
export const UserController = {
    createPatient,
    createAdmin,
    createDoctor,
    getAllUserFromDB,
    getMyProfile,
    changeProfileStatus,
};
