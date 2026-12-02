const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@supportgenie.com';
  const password = 'password123';

  // Check if user exists
  let user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    const password_hash = await bcrypt.hash(password, 10);
    user = await prisma.user.create({
      data: {
        email,
        password_hash,
      }
    });
    console.log(`Created demo user: ${user.email}`);
  } else {
    console.log(`Demo user already exists: ${user.email}`);
  }

  // Check for workspace
  let workspace = await prisma.workspace.findFirst({ where: { owner_id: user.id } });
  if (!workspace) {
    workspace = await prisma.workspace.create({
      data: {
        name: "Demo Workspace",
        owner_id: user.id,
      }
    });
    console.log(`Created workspace: ${workspace.name}`);
  }

  // Ensure membership
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspace_id_user_id: { workspace_id: workspace.id, user_id: user.id } }
  });
  if (!membership) {
    await prisma.workspaceMember.create({
      data: {
        workspace_id: workspace.id,
        user_id: user.id,
        role: 'admin'
      }
    });
  }

  // Check for bot
  const bots = await prisma.bot.findMany({ where: { workspace_id: workspace.id } });
  if (bots.length === 0) {
    await prisma.bot.create({
      data: {
        workspace_id: workspace.id,
        name: "SupportGenie Bot",
        instructions: "You are a helpful customer support bot.",
        welcome_message: "Hi! How can I help you?",
        theme_color: "#3b82f6" // blue-500
      }
    });
    console.log('Created sample bot');
  } else {
    console.log('Bot already exists in workspace');
  }

  console.log('Seed completed.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
