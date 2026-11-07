/**
 * Rotas de Patient — a camada que só ROTEIA.
 * Método + caminho + esteira de middlewares + controller. Nada mais.
 *
 * TODO AUTH-7 — (parte NÃO guiada) a matriz de permissões diz
 * quem pode passar por cada porta. Aplique-a aqui quando o que
 * falta no middlewares/auth.ts existir.
 */
import { Router } from "express";
import * as patientsController from "../controllers/patients.controller";
import { requireAuth, requireRole } from "../middlewares/auth";
import { uploadPhoto } from "../middlewares/upload";
import { validate } from "../middlewares/validate";
import { createPatientSchema } from "../validation/patients.schemas";

export const patientsRouter = Router();

patientsRouter.use(requireAuth);

patientsRouter.get(
  "/",
  requireRole("admin", "profissional", "recepcao"),
  patientsController.list,
);
patientsRouter.get(
  "/:id",
  requireRole("admin", "profissional", "recepcao"),
  patientsController.getById,
);
patientsRouter.post(
  "/",
  requireRole("admin", "profissional", "recepcao"),
  validate(createPatientSchema),
  patientsController.create,
);
patientsRouter.post(
  "/:id/photo",
  requireRole("admin", "profissional", "recepcao"),
  uploadPhoto.single("photo"),
  patientsController.uploadPhoto,
);
