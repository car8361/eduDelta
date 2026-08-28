import { Router } from "express";
import {validate, isClassTeacher, isClassMember} from "../../../middleware.js";
import * as scheme from "../../../Schemes/class_courses.js";
import * as controller from "../../../Controllers/class_courses.js";
const router = Router({mergeParams: true});

router.get("/", validate({params: scheme.classIdParamsScheme }), isClassMember(), controller.GetCourses ); // gets class courses

router.post("/:courseId", validate({params: scheme.changeParamsScheme }), isClassTeacher(), controller.AddCourse ); // adds a course

router.delete("/:courseId", validate({params: scheme.changeParamsScheme }),  isClassTeacher(), controller.DeleteCourse ); //odebrání kurzu ze třídy

export default router;