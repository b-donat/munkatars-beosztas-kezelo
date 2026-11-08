import { Router } from "express";

import cleaningInspectionRouter from "./cleaning-inspection.routes.js";
import cleaningLookupRouter from "./cleaning-lookup.routes.js";
import cleaningTaskRouter from "./cleaning-task.routes.js";

const cleaningRouter = Router();

cleaningRouter.use(cleaningLookupRouter);
cleaningRouter.use(cleaningTaskRouter);
cleaningRouter.use(cleaningInspectionRouter);

export default cleaningRouter;
