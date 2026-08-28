import { Router } from "express";
import {isAuthenticated} from "../../middleware.js";
import * as controller from "../../Controllers/users.js";
const router = Router({ mergeParams: true });

router.get("/me/courses", isAuthenticated(), controller.MyCourses );

router.delete("/", isAuthenticated(), controller.Delete );

export default router;