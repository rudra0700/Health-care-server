import express from "express";
import { UserRole } from "../../../../generated/prisma/enums";
import { auth } from "../../middlewares/auth";
import { MetaController } from "./meta.controller";
const router = express.Router();

router.get(
  "/",
  auth(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN),
  MetaController.fetchDashboardMetaData,
);

export const MetaRoutes = router;
