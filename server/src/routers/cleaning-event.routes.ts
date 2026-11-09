import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";

import {
  buildEventTaskPreview,
  createEventWithTasks,
  eventTemplateInclude,
  getActiveEventTemplate,
  getEventTemplateProblem,
} from "../services/cleaning-event.service.js";

import {
  parseEventDate,
  parseEventTemplateTasks,
} from "../utils/cleaning-event.utils.js";

const cleaningEventRouter = Router();

cleaningEventRouter.get(
  "/event-templates",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (_req, res, next) => {
    try {
      const templates = await prisma.cleaningEventTemplate.findMany({
        where: {
          isActive: true,
        },
        include: eventTemplateInclude,
        orderBy: {
          name: "asc",
        },
      });

      res.status(200).json(templates);
    } catch (error) {
      next(error);
    }
  },
);

cleaningEventRouter.post(
  "/event-templates",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const name =
        typeof req.body?.name === "string" ? req.body.name.trim() : "";

      const tasks = parseEventTemplateTasks(req.body?.tasks);

      if (!name) {
        res.status(400).json({
          msg: "Az eseménysablon nevének megadása kötelező.",
        });
        return;
      }

      if (name.length > 100) {
        res.status(400).json({
          msg: "Az eseménysablon neve legfeljebb 100 karakter lehet.",
        });
        return;
      }

      if (!tasks || tasks.length === 0) {
        res.status(400).json({
          msg: "Az eseménysablonhoz legalább egy feladat szükséges.",
        });
        return;
      }

      if (tasks.length > 100) {
        res.status(400).json({
          msg: "Egy eseménysablon legfeljebb 100 feladatot tartalmazhat.",
        });
        return;
      }

      if (
        tasks.some(
          (task) => !Number.isInteger(task.locationId) || task.locationId < 1,
        )
      ) {
        res.status(400).json({
          msg: "Minden feladathoz érvényes helyiséget kell választani.",
        });
        return;
      }

      if (
        tasks.some(
          (task) =>
            task.cleanerId !== null &&
            (!Number.isInteger(task.cleanerId) || task.cleanerId < 1),
        )
      ) {
        res.status(400).json({
          msg: "Érvénytelen takarító.",
        });
        return;
      }

      if (tasks.some((task) => !task.title || task.title.length > 100)) {
        res.status(400).json({
          msg: "Minden feladat címe 1 és 100 karakter közötti legyen.",
        });
        return;
      }

      if (
        tasks.some(
          (task) =>
            !Number.isInteger(task.offsetMinutes) ||
            task.offsetMinutes < -1440 ||
            task.offsetMinutes > 2880,
        )
      ) {
        res.status(400).json({
          msg: "Az időeltolás -1440 és 2880 perc közötti egész szám lehet.",
        });
        return;
      }

      const locationIds = Array.from(
        new Set(tasks.map((task) => task.locationId)),
      );

      const cleanerIds = Array.from(
        new Set(
          tasks
            .map((task) => task.cleanerId)
            .filter((cleanerId): cleanerId is number => cleanerId !== null),
        ),
      );

      const [locations, cleaners, existingTemplate] = await Promise.all([
        prisma.location.findMany({
          where: {
            id: {
              in: locationIds,
            },
            isActive: true,
            area: {
              isActive: true,
            },
          },
          select: {
            id: true,
          },
        }),

        cleanerIds.length === 0
          ? Promise.resolve([])
          : prisma.user.findMany({
              where: {
                id: {
                  in: cleanerIds,
                },
                role: "CLEANER",
                isActive: true,
              },
              select: {
                id: true,
              },
            }),

        prisma.cleaningEventTemplate.findUnique({
          where: {
            name,
          },
          select: {
            id: true,
          },
        }),
      ]);

      if (existingTemplate) {
        res.status(409).json({
          msg: "Már létezik ilyen nevű eseménysablon.",
        });
        return;
      }

      if (locations.length !== locationIds.length) {
        res.status(404).json({
          msg: "Egy vagy több aktív helyiség nem található.",
        });
        return;
      }

      if (cleaners.length !== cleanerIds.length) {
        res.status(404).json({
          msg: "Egy vagy több aktív takarító nem található.",
        });
        return;
      }

      const template = await prisma.cleaningEventTemplate.create({
        data: {
          name,
          taskTemplates: {
            create: tasks,
          },
        },
        include: eventTemplateInclude,
      });

      res.status(201).json(template);
    } catch (error) {
      next(error);
    }
  },
);

cleaningEventRouter.post(
  "/events/preview",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const eventTemplateId = Number(req.body?.eventTemplateId);

      const startsAt = parseEventDate(req.body?.startsAt);

      if (!Number.isInteger(eventTemplateId) || eventTemplateId < 1) {
        res.status(400).json({
          msg: "Válassz érvényes eseménysablont.",
        });
        return;
      }

      if (!startsAt) {
        res.status(400).json({
          msg: "Érvénytelen eseményidőpont.",
        });
        return;
      }

      const template = await getActiveEventTemplate(eventTemplateId);

      const templateProblem = getEventTemplateProblem(template);

      if (templateProblem) {
        res.status(template ? 409 : 404).json({
          msg: templateProblem,
        });
        return;
      }

      if (!template) {
        return;
      }

      res.status(200).json({
        eventTemplateId: template.id,
        templateName: template.name,
        startsAt,
        tasks: buildEventTaskPreview(template, startsAt),
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningEventRouter.post(
  "/events",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const eventTemplateId = Number(req.body?.eventTemplateId);

      const name =
        typeof req.body?.name === "string" ? req.body.name.trim() : "";

      const startsAt = parseEventDate(req.body?.startsAt);

      if (!Number.isInteger(eventTemplateId) || eventTemplateId < 1) {
        res.status(400).json({
          msg: "Válassz érvényes eseménysablont.",
        });
        return;
      }

      if (!name || name.length > 150) {
        res.status(400).json({
          msg: "Az esemény neve 1 és 150 karakter közötti legyen.",
        });
        return;
      }

      if (!startsAt) {
        res.status(400).json({
          msg: "Érvénytelen eseményidőpont.",
        });
        return;
      }

      const template = await getActiveEventTemplate(eventTemplateId);

      const templateProblem = getEventTemplateProblem(template);

      if (templateProblem) {
        res.status(template ? 409 : 404).json({
          msg: templateProblem,
        });
        return;
      }

      if (!template) {
        return;
      }

      const result = await createEventWithTasks(template, name, startsAt);

      res.status(201).json({
        id: result.event.id,
        name: result.event.name,
        startsAt: result.event.startsAt,
        createdCount: result.createdCount,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningEventRouter.patch(
  "/event-templates/:templateId/deactivate",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const templateId = Number(req.params.templateId);

      if (!Number.isInteger(templateId) || templateId < 1) {
        res.status(400).json({
          msg: "Érvénytelen eseménysablon-azonosító.",
        });
        return;
      }

      const result = await prisma.cleaningEventTemplate.updateMany({
        where: {
          id: templateId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });

      if (result.count === 0) {
        res.status(404).json({
          msg: "Az aktív eseménysablon nem található.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default cleaningEventRouter;
