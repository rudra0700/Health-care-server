import { UserStatus } from "../../../../generated/prisma/client";
import { prisma } from "../../../../lib/prisma";
import { paginationHelper } from "../../helper/paginationHelper";
import { adminSearchAbleFields } from "./admin.constant";
const getAllFromDB = async (params, options) => {
    const { page, limit, skip } = paginationHelper(options);
    const { searchTerm, ...filterData } = params;
    const andCondions = [];
    if (params.searchTerm) {
        andCondions.push({
            OR: adminSearchAbleFields.map((field) => ({
                [field]: {
                    contains: params.searchTerm,
                    mode: "insensitive",
                },
            })),
        });
    }
    if (Object.keys(filterData).length > 0) {
        andCondions.push({
            AND: Object.keys(filterData).map((key) => ({
                [key]: {
                    equals: filterData[key],
                },
            })),
        });
    }
    andCondions.push({
        isDeleted: false,
    });
    //console.dir(andCondions, { depth: 'inifinity' })
    const whereConditons = { AND: andCondions };
    const result = await prisma.admin.findMany({
        where: whereConditons,
        skip,
        take: limit,
        orderBy: options.sortBy && options.sortOrder
            ? {
                [options.sortBy]: options.sortOrder,
            }
            : {
                createdAt: "desc",
            },
    });
    const total = await prisma.admin.count({
        where: whereConditons,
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
const getByIdFromDB = async (id) => {
    const result = await prisma.admin.findUnique({
        where: {
            id,
            isDeleted: false,
        },
    });
    return result;
};
const updateIntoDB = async (id, data) => {
    await prisma.admin.findUniqueOrThrow({
        where: {
            id,
            isDeleted: false,
        },
    });
    const result = await prisma.admin.update({
        where: {
            id,
        },
        data,
    });
    return result;
};
const deleteFromDB = async (id) => {
    await prisma.admin.findUniqueOrThrow({
        where: {
            id,
        },
    });
    const result = await prisma.$transaction(async (transactionClient) => {
        const adminDeletedData = await transactionClient.admin.delete({
            where: {
                id,
            },
        });
        await transactionClient.user.delete({
            where: {
                email: adminDeletedData.email,
            },
        });
        return adminDeletedData;
    });
    return result;
};
const softDeleteFromDB = async (id) => {
    await prisma.admin.findUniqueOrThrow({
        where: {
            id,
            isDeleted: false,
        },
    });
    const result = await prisma.$transaction(async (transactionClient) => {
        const adminDeletedData = await transactionClient.admin.update({
            where: {
                id,
            },
            data: {
                isDeleted: true,
            },
        });
        await transactionClient.user.update({
            where: {
                email: adminDeletedData.email,
            },
            data: {
                status: UserStatus.DELETED,
            },
        });
        return adminDeletedData;
    });
    return result;
};
export const AdminService = {
    getAllFromDB,
    getByIdFromDB,
    updateIntoDB,
    deleteFromDB,
    softDeleteFromDB,
};
