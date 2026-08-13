import { UserStatus } from "../../../../generated/prisma/enums";
import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcryptjs";
import config from "../../../config";
import { jwtHelper } from "../../helper/jwtHelper";
import ApiErrors from "../../errors/apiErrors";
import httpStatus from "http-status";
import emailSender from "./emailSender";
const login = async (payload) => {
    const user = await prisma.user.findUniqueOrThrow({
        where: {
            email: payload.email,
            status: UserStatus.ACTIVE,
        },
    });
    const isCorrctPassword = await bcrypt.compare(payload.password, user.password);
    if (!isCorrctPassword) {
        throw new ApiErrors(httpStatus.BAD_REQUEST, "Password is incorrect");
    }
    const accessToken = jwtHelper.generateToken({ email: user.email, role: user.role }, config.jwt.jwt_access_secret, "1h");
    const refreshToken = jwtHelper.generateToken({ email: user.email, role: user.role }, config.jwt.jwt_refresh_secret, "90d");
    return {
        accessToken,
        refreshToken,
        needChangePassword: user.needChangePassword,
    };
};
const refreshToken = async (token) => {
    let decodedData;
    try {
        decodedData = jwtHelper.verifyToken(token, config.jwt.jwt_refresh_secret);
    }
    catch (err) {
        throw new Error("You are not authorized!");
    }
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            email: decodedData.email,
            status: UserStatus.ACTIVE,
        },
    });
    const accessToken = jwtHelper.generateToken({
        email: userData.email,
        role: userData.role,
    }, config.jwt.jwt_access_secret, config.jwt.jwt_access_expiresIn);
    return {
        accessToken,
        needChangePassword: userData.needChangePassword,
    };
};
const changePassword = async (user, payload) => {
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            email: user.email,
            status: UserStatus.ACTIVE,
        },
    });
    const isCorrectPassword = await bcrypt.compare(payload.oldPassword, userData.password);
    if (!isCorrectPassword) {
        throw new Error("Password incorrect!");
    }
    const hashedPassword = await bcrypt.hash(payload.newPassword, Number(config.jwt.salt_round));
    await prisma.user.update({
        where: {
            email: userData.email,
        },
        data: {
            password: hashedPassword,
            needChangePassword: false,
        },
    });
    return {
        message: "Password changed successfully!",
    };
};
const forgotPassword = async (payload) => {
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            email: payload.email,
            status: UserStatus.ACTIVE,
        },
    });
    const resetPassToken = jwtHelper.generateToken({ email: userData.email, role: userData.role }, config.jwt.reset_secret, config.jwt.reset_expiresIn);
    const resetPassLink = config.jwt.reset_link + `?userId=${userData.id}&token=${resetPassToken}`;
    await emailSender(userData.email, `
        <div>
            <p>Dear User,</p>
            <p>Your password reset link 
                <a href=${resetPassLink}>
                    <button>
                        Reset Password
                    </button>
                </a>
            </p>

        </div>
        `);
};
const resetPassword = async (token, payload) => {
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            id: payload.id,
            status: UserStatus.ACTIVE,
        },
    });
    const isValidToken = jwtHelper.verifyToken(token, config.jwt.reset_secret);
    if (!isValidToken) {
        throw new ApiErrors(httpStatus.FORBIDDEN, "Forbidden!");
    }
    // hash password
    const password = await bcrypt.hash(payload.password, Number(config.jwt.salt_round));
    // update into database
    await prisma.user.update({
        where: {
            id: payload.id,
        },
        data: {
            password,
        },
    });
};
// before update
// const getMe = async (session: any) => {
//   const accessToken = session.accessToken;
//   const decodedData = jwtHelper.verifyToken(
//     accessToken,
//     config.jwt.jwt_access_secret as Secret,
//   );
//   const userData = await prisma.user.findUniqueOrThrow({
//     where: {
//       email: decodedData.email,
//       status: UserStatus.ACTIVE,
//     },
//   });
//   const { id, email, role, needChangePassword, status } = userData;
//   return {
//     id,
//     email,
//     role,
//     needChangePassword,
//     status,
//   };
// };
// after update
const getMe = async (user) => {
    const accessToken = user.accessToken;
    const decodedData = jwtHelpers.verifyToken(accessToken, config.jwt.jwt_secret);
    const userData = await prisma.user.findUniqueOrThrow({
        where: {
            email: decodedData.email,
            status: UserStatus.ACTIVE
        },
        select: {
            id: true,
            email: true,
            role: true,
            needPasswordChange: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            admin: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    profilePhoto: true,
                    contactNumber: true,
                    isDeleted: true,
                    createdAt: true,
                    updatedAt: true,
                }
            },
            doctor: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    profilePhoto: true,
                    contactNumber: true,
                    address: true,
                    registrationNumber: true,
                    experience: true,
                    gender: true,
                    appointmentFee: true,
                    qualification: true,
                    currentWorkingPlace: true,
                    designation: true,
                    averageRating: true,
                    isDeleted: true,
                    createdAt: true,
                    updatedAt: true,
                    doctorSpecialties: {
                        include: {
                            specialities: true
                        }
                    }
                }
            },
            patient: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    profilePhoto: true,
                    contactNumber: true,
                    address: true,
                    isDeleted: true,
                    createdAt: true,
                    updatedAt: true,
                    patientHealthData: true,
                }
            }
        }
    });
    return userData;
};
export const AuthServices = {
    login,
    refreshToken,
    changePassword,
    forgotPassword,
    resetPassword,
    getMe,
};
