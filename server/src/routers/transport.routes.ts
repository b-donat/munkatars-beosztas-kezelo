import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import {
  parseCreateTransportAddressInput,
  parseCreateVehicleInput,
} from "../utils/transport.validation.js";

const router = Router();

router.post(
  "/vehicles",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    try {
      const input = parseCreateVehicleInput(request.body);

      const activeVehicle = await prisma.vehicle.findFirst({
        where: {
          licensePlate: input.licensePlate,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (activeVehicle) {
        response.status(409).json({
          msg: "Ezzel a rendszámmal már létezik aktív jármű.",
        });
        return;
      }

      const vehicle = await prisma.vehicle.create({
        data: input,
      });

      response.status(201).json(vehicle);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/vehicles",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const vehicles = await prisma.vehicle.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          licensePlate: "asc",
        },
      });

      response.status(200).json(vehicles);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/vehicles/:vehicleId",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    try {
      const vehicleId = Number(request.params.vehicleId);

      if (!Number.isInteger(vehicleId) || vehicleId < 1) {
        response.status(400).json({
          msg: "Érvénytelen járműazonosító.",
        });
        return;
      }

      const existingVehicle = await prisma.vehicle.findUnique({
        where: {
          id: vehicleId,
        },
      });

      if (!existingVehicle) {
        response.status(404).json({
          msg: "A jármű nem található.",
        });
        return;
      }

      if (!existingVehicle.isActive) {
        response.status(409).json({
          msg: "A jármű már inaktív.",
        });
        return;
      }

      const deactivatedVehicle = await prisma.vehicle.update({
        where: {
          id: vehicleId,
        },
        data: {
          isActive: false,
        },
      });

      response.json(deactivatedVehicle);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/addresses",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const addresses = await prisma.transportAddress.findMany({
        where: {
          isActive: true,
        },
        orderBy: [{ city: "asc" }, { name: "asc" }],
      });

      response.status(200).json(addresses);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/addresses",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    let input: ReturnType<typeof parseCreateTransportAddressInput>;

    try {
      input = parseCreateTransportAddressInput(request.body);
    } catch (error) {
      response.status(400).json({
        msg: error instanceof Error ? error.message : "Érvénytelen kérés.",
      });
      return;
    }

    try {
      const existingAddress = await prisma.transportAddress.findFirst({
        where: {
          name: input.name,
          country: input.country,
          postalCode: input.postalCode,
          city: input.city,
          street: input.street,
          houseNumber: input.houseNumber,
          locationDetail: input.locationDetail,
        },
      });

      if (existingAddress?.isActive) {
        response.status(409).json({
          msg: "Ez a cím már szerepel az aktív címek között.",
        });
        return;
      }

      if (existingAddress) {
        const restoredAddress = await prisma.transportAddress.update({
          where: {
            id: existingAddress.id,
          },
          data: {
            isActive: true,
          },
        });

        response.status(200).json(restoredAddress);
        return;
      }

      const createdAddress = await prisma.transportAddress.create({
        data: input,
      });

      response.status(201).json(createdAddress);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/addresses/:addressId",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    try {
      const addressId = Number(request.params.addressId);

      if (!Number.isInteger(addressId) || addressId < 1) {
        response.status(400).json({
          msg: "Érvénytelen címazonosító.",
        });
        return;
      }

      const existingAddress = await prisma.transportAddress.findUnique({
        where: {
          id: addressId,
        },
      });

      if (!existingAddress) {
        response.status(404).json({
          msg: "A cím nem található.",
        });
        return;
      }

      if (!existingAddress.isActive) {
        response.status(409).json({
          msg: "A cím már törölve van.",
        });
        return;
      }

      const deletedAddress = await prisma.transportAddress.update({
        where: {
          id: addressId,
        },
        data: {
          isActive: false,
        },
      });

      response.status(200).json(deletedAddress);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
