import { Router } from "express";
import { isUserRole, validate } from "../../middleware.js";
import * as scheme from "../../Schemes/admin.js";
import * as controller from "../../Controllers/admin.js";

const router = Router();

router.use(isUserRole("admin"));

router.get('/users', validate({ query: scheme.userQueryScheme }), controller.getUsers);
router.delete('/users/:userId', validate({ params: scheme.deleteUserParamsScheme }), controller.deleteUser);

router.get('/courses', validate({ query: scheme.courseQueryScheme }), controller.getCourses);
router.delete('/courses/:courseId', validate({ params: scheme.deleteCourseParamsScheme }), controller.deleteCourse);

router.get('/reports', validate({ query: scheme.reportsQueryScheme }), controller.getReports);
router.get('/reports/:reportId', validate({ params: scheme.reportIdParamsScheme }), controller.getReportDetail);
router.patch('/reports/:reportId/status', validate({ params: scheme.reportIdParamsScheme, body: scheme.updateReportScheme }), controller.updateReport);

export default router;