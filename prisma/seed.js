const { PrismaClient } = require('@prisma/client');
const { hash } = require('@node-rs/argon2');

const prisma = new PrismaClient();

async function hashPassword(password) {
  return hash(password, { memoryCost: 19456, timeCost: 2, outputLen: 32, parallelism: 1 });
}

async function main() {
  console.log('Seeding database...');

  const passwordHash = await hashPassword('demo1234');
  const user = await prisma.user.upsert({
    where: { email: 'demo@pulseboard.dev' },
    update: {},
    create: { email: 'demo@pulseboard.dev', passwordHash, name: 'Demo User' },
  });
  console.log('Created user:', user.email);

  const project1 = await prisma.project.upsert({
    where: { key: 'PULSE' },
    update: {},
    create: { name: 'PulseBoard', key: 'PULSE', color: '#6366f1' },
  });
  const project2 = await prisma.project.upsert({
    where: { key: 'DEV' },
    update: {},
    create: { name: 'Development', key: 'DEV', color: '#22c55e' },
  });
  console.log('Created projects:', project1.key, project2.key);

  const labels = await Promise.all([
    prisma.label.upsert({ where: { name: 'bug' }, update: {}, create: { name: 'bug', color: '#ef4444' } }),
    prisma.label.upsert({ where: { name: 'feature' }, update: {}, create: { name: 'feature', color: '#22c55e' } }),
    prisma.label.upsert({ where: { name: 'docs' }, update: {}, create: { name: 'docs', color: '#3b82f6' } }),
    prisma.label.upsert({ where: { name: 'urgent' }, update: {}, create: { name: 'urgent', color: '#f97316' } }),
  ]);
  console.log('Created labels:', labels.map((l) => l.name).join(', '));

  const items = [
    {
      title: 'Set up authentication system',
      description: 'Implement user registration, login, and session management with secure password hashing.',
      status: 'DONE',
      priority: 'HIGH',
      type: 'FEATURE',
      projectId: project1.id,
      labelIndexes: [1],
    },
    {
      title: 'Design bento grid dashboard layout',
      description: 'Create responsive bento grid with dark-first theme for the main dashboard.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      type: 'TASK',
      projectId: project1.id,
      labelIndexes: [1],
    },
    {
      title: 'Fix command palette keyboard navigation',
      description: 'Arrow keys not working properly in command palette on Firefox.',
      status: 'TODO',
      priority: 'MEDIUM',
      type: 'BUG',
      projectId: project1.id,
      labelIndexes: [0, 3],
    },
    {
      title: 'Add optimistic updates for item mutations',
      description: 'Implement optimistic UI updates with rollback on error for create, update, delete operations.',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      type: 'FEATURE',
      projectId: project1.id,
      labelIndexes: [1],
    },
    {
      title: 'Write API documentation',
      description: 'Document all REST endpoints with examples and response schemas.',
      status: 'TODO',
      priority: 'LOW',
      type: 'TASK',
      projectId: project2.id,
      labelIndexes: [2],
    },
    {
      title: 'Implement release tracking',
      description: 'Add release items with version management and changelog generation.',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      type: 'RELEASE',
      projectId: project1.id,
      labelIndexes: [1],
    },
  ];

  let created = 0;
  for (const itemData of items) {
    const existing = await prisma.item.findFirst({
      where: { title: itemData.title, reporterId: user.id },
      select: { id: true },
    });
    if (existing) continue;

    const { labelIndexes, ...data } = itemData;
    await prisma.item.create({
      data: {
        ...data,
        reporterId: user.id,
        assigneeId: user.id,
        labels: { connect: labelIndexes.map((index) => ({ id: labels[index].id })) },
      },
    });
    created += 1;
  }

  console.log(`Created ${created} sample items (${items.length - created} already existed)`);
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
