import { Router } from "express"
import {isAuthenticated, validate} from "../../middleware.js";
import * as scheme from "../../Schemes/reports.js";
import * as controller from "../../Controllers/reports.js";
const router = Router();

router.post('/', isAuthenticated(), validate({body: scheme.reportBodyScheme}), controller.createReport);

export default router;