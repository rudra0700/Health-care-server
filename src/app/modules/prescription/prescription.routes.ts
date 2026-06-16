import express from "express";
import { PrescriptionController } from "./prescription.controller";
import { UserRole } from "../../../../generated/prisma/enums";
import { auth } from "../../middlewares/auth";
const router = express.Router();

router.post(
  "/",
  auth(UserRole.DOCTOR),
  PrescriptionController.createPrescription,
);

router.get(
  "/my-prescription",
  auth(UserRole.PATIENT),
  PrescriptionController.patientPrescription,
);

export const PrescriptionRoutes = router;
