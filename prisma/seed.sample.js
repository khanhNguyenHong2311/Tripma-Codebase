// SAMPLE SEED SCRIPT — copy this pattern to seed your own data.
//
// 1. Uncomment the SampleItem model in prisma/schema.prisma and run
//    `npx prisma migrate dev --name add_sample_item`.
// 2. Rename this file (drop the ".sample"), fill in real data below.
// 3. Add a script to package.json, e.g. "seed": "node prisma/seed.js",
//    then run `npm run seed`.

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // await prisma.sampleItem.createMany({
  //   data: [
  //     { name: "First item", description: "Example row" },
  //     { name: "Second item", description: "Another example row" },
  //   ],
  // });
  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
