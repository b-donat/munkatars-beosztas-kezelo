import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import {
  parseCreateTransportAddressInput,
  parseCreateTransportContactInput,
  parseCreateTransportCustomerInput,
  parseCreateTransportInput,
  parseCreateVehicleInput,
} from "../utils/transport.validation.js";

const router = Router();

const transportInclude = {
  driver: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  },
  customer: true,
  contact: true,
  vehicle: true,
  departureAddress: true,
  arrivalAddress: true,
  stops: {
    orderBy: {
      stopNumber: "asc" as const,
    },
    include: {
      address: true,
    },
  },
};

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

router.get(
  "/transports",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const transports = await prisma.transport.findMany({
        include: transportInclude,
        orderBy: {
          departureTime: "asc",
        },
      });

      response.status(200).json(transports);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/transports",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    let input: ReturnType<typeof parseCreateTransportInput>;

    try {
      input = parseCreateTransportInput(request.body);
    } catch (error) {
      response.status(400).json({
        msg: error instanceof Error ? error.message : "Érvénytelen kérés.",
      });
      return;
    }

    try {
      const [
        customer,
        contact,
        vehicle,
        departureAddress,
        arrivalAddress,
        driver,
        activeStopCount,
      ] = await Promise.all([
        prisma.transportCustomer.findFirst({
          where: {
            id: input.customerId,
            isActive: true,
          },
        }),

        prisma.transportContact.findFirst({
          where: {
            id: input.contactId,
            isActive: true,
          },
        }),

        prisma.vehicle.findFirst({
          where: {
            id: input.vehicleId,
            isActive: true,
          },
        }),

        prisma.transportAddress.findFirst({
          where: {
            id: input.departureAddressId,
            isActive: true,
          },
        }),

        prisma.transportAddress.findFirst({
          where: {
            id: input.arrivalAddressId,
            isActive: true,
          },
        }),

        input.driverId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: input.driverId,
                role: "DRIVER",
                isActive: true,
              },
            }),

        prisma.transportAddress.count({
          where: {
            id: {
              in: input.stopAddressIds,
            },
            isActive: true,
          },
        }),
      ]);

      if (!customer) {
        response.status(400).json({
          msg: "A kiválasztott megrendelő nem aktív vagy nem található.",
        });
        return;
      }

      if (!contact) {
        response.status(400).json({
          msg: "A kiválasztott kapcsolattartó nem aktív vagy nem található.",
        });
        return;
      }

      if (!vehicle) {
        response.status(400).json({
          msg: "A kiválasztott jármű nem aktív vagy nem található.",
        });
        return;
      }

      if (input.passengerCount > vehicle.capacity) {
        response.status(400).json({
          msg: `Az utaslétszám nem lehet több a jármű ${vehicle.capacity} fős kapacitásánál.`,
        });
        return;
      }

      if (!departureAddress) {
        response.status(400).json({
          msg: "A kiválasztott indulási cím nem aktív vagy nem található.",
        });
        return;
      }

      if (!arrivalAddress) {
        response.status(400).json({
          msg: "A kiválasztott érkezési cím nem aktív vagy nem található.",
        });
        return;
      }

      if (input.driverId !== null && !driver) {
        response.status(400).json({
          msg: "A kiválasztott sofőr nem aktív vagy nem található.",
        });
        return;
      }

      if (activeStopCount !== input.stopAddressIds.length) {
        response.status(400).json({
          msg: "Egy vagy több köztes megálló nem aktív vagy nem található.",
        });
        return;
      }

      if (input.status !== "PLANNED") {
        response.status(400).json({
          msg: "Új fuvar csak tervezett státusszal hozható létre.",
        });
        return;
      }

      const transport = await prisma.transport.create({
        data: {
          customerId: input.customerId,
          contactId: input.contactId,
          vehicleId: input.vehicleId,
          driverId: input.driverId,

          departureAddressId: input.departureAddressId,
          arrivalAddressId: input.arrivalAddressId,
          departureTime: input.departureTime,
          garageDepartureTime: input.garageDepartureTime,
          expectedArrivalTime: input.expectedArrivalTime,

          passengerCount: input.passengerCount,
          description: input.description,
          status: "PLANNED",

          stops: {
            create: input.stopAddressIds.map((addressId, index) => ({
              addressId,
              stopNumber: index + 1,
            })),
          },
        },

        include: transportInclude,
      });

      response.status(201).json(transport);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/customers",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const customers = await prisma.transportCustomer.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      });

      response.status(200).json(customers);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/customers",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    let input: ReturnType<typeof parseCreateTransportCustomerInput>;

    try {
      input = parseCreateTransportCustomerInput(request.body);
    } catch (error) {
      response.status(400).json({
        msg: error instanceof Error ? error.message : "Érvénytelen kérés.",
      });
      return;
    }

    try {
      const existingCustomer = await prisma.transportCustomer.findFirst({
        where: {
          name: {
            equals: input.name,
            mode: "insensitive",
          },
        },
      });

      if (existingCustomer?.isActive) {
        response.status(409).json({
          msg: "Ez a csapat már szerepel az aktív csapatok között.",
        });
        return;
      }

      if (existingCustomer) {
        const restoredCustomer = await prisma.transportCustomer.update({
          where: {
            id: existingCustomer.id,
          },
          data: {
            name: input.name,
            isActive: true,
          },
        });

        response.status(200).json(restoredCustomer);
        return;
      }

      const createdCustomer = await prisma.transportCustomer.create({
        data: input,
      });

      response.status(201).json(createdCustomer);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/customers/:customerId",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    try {
      const customerId = Number(request.params.customerId);

      if (!Number.isSafeInteger(customerId) || customerId < 1) {
        response.status(400).json({
          msg: "Érvénytelen csapatazonosító.",
        });
        return;
      }

      const customer = await prisma.transportCustomer.findUnique({
        where: {
          id: customerId,
        },
      });

      if (!customer) {
        response.status(404).json({
          msg: "A csapat nem található.",
        });
        return;
      }

      if (!customer.isActive) {
        response.status(409).json({
          msg: "A csapat már inaktív.",
        });
        return;
      }

      const plannedTransportCount = await prisma.transport.count({
        where: {
          customerId,
          status: "PLANNED",
          departureTime: {
            gte: new Date(),
          },
        },
      });

      if (plannedTransportCount > 0) {
        response.status(409).json({
          msg: "A csapat jövőbeli tervezett fuvarhoz tartozik, ezért nem törölhető.",
        });
        return;
      }

      const deactivatedCustomer = await prisma.transportCustomer.update({
        where: {
          id: customerId,
        },
        data: {
          isActive: false,
        },
      });

      response.status(200).json(deactivatedCustomer);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/contacts",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const contacts = await prisma.transportContact.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      });

      response.status(200).json(contacts);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/contacts",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    let input: ReturnType<typeof parseCreateTransportContactInput>;

    try {
      input = parseCreateTransportContactInput(request.body);
    } catch (error) {
      response.status(400).json({
        msg: error instanceof Error ? error.message : "Érvénytelen kérés.",
      });
      return;
    }

    try {
      const existingContact = await prisma.transportContact.findFirst({
        where: {
          name: {
            equals: input.name,
            mode: "insensitive",
          },
          phone: input.phone,
          email: input.email,
        },
      });

      if (existingContact?.isActive) {
        response.status(409).json({
          msg: "Ez a kapcsolattartó már aktív.",
        });
        return;
      }

      if (existingContact) {
        const restoredContact = await prisma.transportContact.update({
          where: {
            id: existingContact.id,
          },
          data: {
            ...input,
            isActive: true,
          },
        });

        response.status(200).json(restoredContact);
        return;
      }

      const createdContact = await prisma.transportContact.create({
        data: input,
      });

      response.status(201).json(createdContact);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/contacts/:contactId",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    try {
      const contactId = Number(request.params.contactId);

      if (!Number.isSafeInteger(contactId) || contactId < 1) {
        response.status(400).json({
          msg: "Érvénytelen kapcsolattartó-azonosító.",
        });
        return;
      }

      const existingContact = await prisma.transportContact.findUnique({
        where: {
          id: contactId,
        },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          isActive: true,
        },
      });

      if (!existingContact) {
        response.status(404).json({
          msg: "A kapcsolattartó nem található.",
        });
        return;
      }

      const alreadyAnonymized =
        existingContact.name === "Törölt kapcsolattartó" &&
        existingContact.phone === null &&
        existingContact.email === null &&
        !existingContact.isActive;

      if (alreadyAnonymized) {
        response.status(409).json({
          msg: "A kapcsolattartó személyes adatai már törölve vannak.",
        });
        return;
      }

      await prisma.transportContact.update({
        where: {
          id: contactId,
        },
        data: {
          name: "Törölt kapcsolattartó",
          phone: null,
          email: null,
          isActive: false,
        },
      });

      response.status(200).json({
        id: contactId,
        isActive: false,
        personalDataErased: true,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/drivers",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (_request, response, next) => {
    try {
      const drivers = await prisma.user.findMany({
        where: {
          role: "DRIVER",
          isActive: true,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
        orderBy: [
          {
            lastName: "asc",
          },
          {
            firstName: "asc",
          },
        ],
      });

      response.status(200).json(drivers);
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  "/transports/:transportId",
  authenticate,
  requireRoles("DRIVER_MANAGER"),
  async (request, response, next) => {
    const transportId = Number(request.params.transportId);

    if (!Number.isSafeInteger(transportId) || transportId < 1) {
      response.status(400).json({
        msg: "Érvénytelen fuvarazonosító.",
      });
      return;
    }

    let input: ReturnType<typeof parseCreateTransportInput>;

    try {
      input = parseCreateTransportInput(request.body);
    } catch (error) {
      response.status(400).json({
        msg: error instanceof Error ? error.message : "Érvénytelen kérés.",
      });
      return;
    }

    try {
      const existingTransport = await prisma.transport.findUnique({
        where: {
          id: transportId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!existingTransport) {
        response.status(404).json({
          msg: "A fuvar nem található.",
        });
        return;
      }

      if (existingTransport.status !== "PLANNED") {
        response.status(409).json({
          msg: "Csak tervezett fuvar módosítható.",
        });
        return;
      }

      const [
        customer,
        contact,
        vehicle,
        departureAddress,
        arrivalAddress,
        driver,
        activeStopCount,
      ] = await Promise.all([
        prisma.transportCustomer.findFirst({
          where: {
            id: input.customerId,
            isActive: true,
          },
          select: {
            id: true,
          },
        }),

        prisma.transportContact.findFirst({
          where: {
            id: input.contactId,
            isActive: true,
          },
          select: {
            id: true,
          },
        }),

        prisma.vehicle.findFirst({
          where: {
            id: input.vehicleId,
            isActive: true,
          },
          select: {
            id: true,
            capacity: true,
          },
        }),

        prisma.transportAddress.findFirst({
          where: {
            id: input.departureAddressId,
            isActive: true,
          },
          select: {
            id: true,
          },
        }),

        prisma.transportAddress.findFirst({
          where: {
            id: input.arrivalAddressId,
            isActive: true,
          },
          select: {
            id: true,
          },
        }),

        input.driverId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: input.driverId,
                role: "DRIVER",
                isActive: true,
              },
              select: {
                id: true,
              },
            }),

        prisma.transportAddress.count({
          where: {
            id: {
              in: input.stopAddressIds,
            },
            isActive: true,
          },
        }),
      ]);

      if (!customer) {
        response.status(400).json({
          msg: "A kiválasztott megrendelő nem aktív vagy nem található.",
        });
        return;
      }

      if (!contact) {
        response.status(400).json({
          msg: "A kiválasztott kapcsolattartó nem aktív vagy nem található.",
        });
        return;
      }

      if (!vehicle) {
        response.status(400).json({
          msg: "A kiválasztott jármű nem aktív vagy nem található.",
        });
        return;
      }

      if (input.passengerCount > vehicle.capacity) {
        response.status(400).json({
          msg: `Az utaslétszám nem lehet több a jármű ${vehicle.capacity} fős kapacitásánál.`,
        });
        return;
      }

      if (!departureAddress) {
        response.status(400).json({
          msg: "A kiválasztott indulási cím nem aktív vagy nem található.",
        });
        return;
      }

      if (!arrivalAddress) {
        response.status(400).json({
          msg: "A kiválasztott érkezési cím nem aktív vagy nem található.",
        });
        return;
      }

      if (input.driverId !== null && !driver) {
        response.status(400).json({
          msg: "A kiválasztott sofőr nem aktív vagy nem található.",
        });
        return;
      }

      if (activeStopCount !== input.stopAddressIds.length) {
        response.status(400).json({
          msg: "Egy vagy több köztes megálló nem aktív vagy nem található.",
        });
        return;
      }

      const updatedTransport = await prisma.$transaction(
        async (transaction) => {
          await transaction.transportStop.deleteMany({
            where: {
              transportId,
            },
          });

          return transaction.transport.update({
            where: {
              id: transportId,
            },
            data: {
              customerId: input.customerId,
              contactId: input.contactId,
              vehicleId: input.vehicleId,
              driverId: input.driverId,

              departureAddressId: input.departureAddressId,
              arrivalAddressId: input.arrivalAddressId,
              departureTime: input.departureTime,
              garageDepartureTime: input.garageDepartureTime,
              expectedArrivalTime: input.expectedArrivalTime,

              passengerCount: input.passengerCount,
              description: input.description,
              status: input.status,

              updated_at: new Date(),

              stops: {
                create: input.stopAddressIds.map((addressId, index) => ({
                  addressId,
                  stopNumber: index + 1,
                })),
              },
            },
            include: transportInclude,
          });
        },
      );

      response.status(200).json(updatedTransport);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
