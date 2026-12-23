import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  listPresetsController,
  createPresetController,
  updatePresetController,
  deletePresetController,
} from "../controllers/preset.controller.js"

const router = Router()

router.get("/", authenticate, listPresetsController)
router.post("/", authenticate, createPresetController)
router.patch("/:presetId", authenticate, updatePresetController)
router.delete("/:presetId", authenticate, deletePresetController)

export default router
