import { PrismaClient, SlotStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding slots...");

  const now = new Date();

  for (let i = 0; i < 5; i++) {
    const startTime = new Date(now);
    startTime.setHours(10 + i, 0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(startTime.getHours() + 1);

    await prisma.slot.create({
      data: {
        startTime,
        endTime,
        status: SlotStatus.AVAILABLE,
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
