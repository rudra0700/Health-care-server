import express from "express";
import { PatientController } from "./patient.controller";
import { auth } from "../../middlewares/auth";
import { UserRole } from "../../../../generated/prisma/enums";

const router = express.Router();

router.get("/", PatientController.getAllFromDB);

router.patch("/", auth(UserRole.PATIENT), PatientController.updateIntoDB);

router.get("/:id", PatientController.getByIdFromDB);

router.delete("/soft/:id", PatientController.softDelete);

export const PatientRoutes = router;
