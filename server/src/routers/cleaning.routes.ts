import { Router } from "express";

import cleaningEventRouter from "./cleaning-event.routes.js";
import cleaningInspectionRouter from "./cleaning-inspection.routes.js";
import cleaningLookupRouter from "./cleaning-lookup.routes.js";
import cleaningTaskRouter from "./cleaning-task.routes.js";

const cleaningRouter = Router();

cleaningRouter.use("/inspection", cleaningInspectionRouter);

cleaningRouter.use(cleaningTaskRouter);
cleaningRouter.use(cleaningLookupRouter);
cleaningRouter.use(cleaningEventRouter);

export default cleaningRouter;
