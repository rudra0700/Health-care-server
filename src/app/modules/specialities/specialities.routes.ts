import express, { NextFunction, Request, Response } from "express";
import { SpecialtiesController } from "./specialities.controller";
import { SpecialtiesValidtaion } from "./specialities.validation";
import { fileUploader } from "../../helper/fileUpload";
import { UserRole } from "../../../../generated/prisma/enums";
import { auth } from "../../middlewares/auth";

const router = express.Router();

router.get("/", SpecialtiesController.getAllFromDB);

router.post(
  "/",
  fileUploader.upload.single("file"),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = SpecialtiesValidtaion.create.parse(JSON.parse(req.body.data));
    return SpecialtiesController.inserIntoDB(req, res, next);
  },
);

router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.ADMIN),
  SpecialtiesController.deleteFromDB,
);

export const SpecialtiesRoutes = router;
