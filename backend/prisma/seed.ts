import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bookclub.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@bookclub.com',
      password: hashedPassword,
      isAdmin: true
    }
  });

  const user1 = await prisma.user.upsert({
    where: { email: 'john@bookclub.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john@bookclub.com',
      password: hashedPassword,
      isAdmin: false
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@bookclub.com' },
    update: {},
    create: {
      name: 'Jane Smith',
      email: 'jane@bookclub.com',
      password: hashedPassword,
      isAdmin: false
    }
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'bob@bookclub.com' },
    update: {},
    create: {
      name: 'Bob Wilson',
      email: 'bob@bookclub.com',
      password: hashedPassword,
      isAdmin: false
    }
  });

  console.log('Created users');

  // Create books
  const book1 = await prisma.book.create({
    data: {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '978-0743273565',
      pageCount: 180,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0743273565-L.jpg'
    }
  });

  const book2 = await prisma.book.create({
    data: {
      title: '1984',
      author: 'George Orwell',
      isbn: '978-0451524935',
      pageCount: 328,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0451524935-L.jpg'
    }
  });

  const book3 = await prisma.book.create({
    data: {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '978-0061120084',
      pageCount: 324,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0061120084-L.jpg'
    }
  });

  const book4 = await prisma.book.create({
    data: {
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      isbn: '978-0141439518',
      pageCount: 279,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0141439518-L.jpg'
    }
  });

  const book5 = await prisma.book.create({
    data: {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '978-0547928227',
      pageCount: 310,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0547928227-L.jpg'
    }
  });

  const book6 = await prisma.book.create({
    data: {
      title: 'Harry Potter and the Sorcerer\'s Stone',
      author: 'J.K. Rowling',
      isbn: '978-0439708180',
      pageCount: 309,
      coverImage: 'https://covers.openlibrary.org/b/isbn/978-0439708180-L.jpg'
    }
  });

  console.log('Created books');

  // Create a voting batch
  const batch = await prisma.votingBatch.create({
    data: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      isActive: true,
      batchSize: 3
    }
  });

  console.log('Created voting batch');

  // Create book suggestions
  const suggestion1 = await prisma.bookSuggestion.create({
    data: {
      bookId: book4.id,
      suggestedById: user1.id,
      batchId: batch.id,
      reason: 'A timeless classic about love and social class',
      voteCount: 2
    }
  });

  const suggestion2 = await prisma.bookSuggestion.create({
    data: {
      bookId: book5.id,
      suggestedById: user2.id,
      batchId: batch.id,
      reason: 'An epic fantasy adventure perfect for our club',
      voteCount: 3
    }
  });

  const suggestion3 = await prisma.bookSuggestion.create({
    data: {
      bookId: book6.id,
      suggestedById: user3.id,
      batchId: batch.id,
      reason: 'A magical journey that everyone should read',
      voteCount: 1
    }
  });

  console.log('Created book suggestions');

  // Create votes
  await prisma.vote.createMany({
    data: [
      { userId: user1.id, suggestionId: suggestion2.id },
      { userId: user2.id, suggestionId: suggestion1.id },
      { userId: user2.id, suggestionId: suggestion2.id },
      { userId: user3.id, suggestionId: suggestion2.id },
      { userId: user1.id, suggestionId: suggestion1.id },
      { userId: user3.id, suggestionId: suggestion3.id }
    ]
  });

  console.log('Created votes');

  // Add some books to reading queue
  await prisma.readingQueue.create({
    data: {
      bookId: book1.id,
      orderIndex: 1
    }
  });

  await prisma.readingQueue.create({
    data: {
      bookId: book3.id,
      orderIndex: 2
    }
  });

  console.log('Created reading queue');

  // Create meetings
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  nextMonth.setDate(1);
  // Find first Tuesday
  while (nextMonth.getDay() !== 2) {
    nextMonth.setDate(nextMonth.getDate() + 1);
  }
  nextMonth.setHours(19, 0, 0, 0);

  const meeting1 = await prisma.meeting.create({
    data: {
      date: nextMonth,
      location: 'Central Library - Room 201',
      description: 'Our monthly book club meeting to discuss The Great Gatsby',
      bookId: book1.id
    }
  });

  const pastMeeting = new Date();
  pastMeeting.setMonth(pastMeeting.getMonth() - 1);
  pastMeeting.setDate(1);
  while (pastMeeting.getDay() !== 2) {
    pastMeeting.setDate(pastMeeting.getDate() + 1);
  }
  pastMeeting.setHours(19, 0, 0, 0);

  await prisma.meeting.create({
    data: {
      date: pastMeeting,
      location: 'Central Library - Room 201',
      description: 'Discussion of 1984',
      bookId: book2.id
    }
  });

  console.log('Created meetings');

  // Create RSVPs
  await prisma.rSVP.createMany({
    data: [
      { userId: user1.id, meetingId: meeting1.id, status: 'ATTENDING', respondedAt: new Date() },
      { userId: user2.id, meetingId: meeting1.id, status: 'ATTENDING', respondedAt: new Date() },
      { userId: user3.id, meetingId: meeting1.id, status: 'MAYBE', respondedAt: new Date() },
      { userId: admin.id, meetingId: meeting1.id, status: 'ATTENDING', respondedAt: new Date() }
    ]
  });

  console.log('Created RSVPs');

  // Create ratings for past book
  await prisma.rating.createMany({
    data: [
      { userId: user1.id, bookId: book2.id, stars: 5, review: 'A masterpiece! Orwell\'s vision is chillingly relevant today.', ratedAt: new Date() },
      { userId: user2.id, bookId: book2.id, stars: 4, review: 'Great book, though quite dark. Made me think a lot.', ratedAt: new Date() },
      { userId: user3.id, bookId: book2.id, stars: 5, review: 'Essential reading. Everyone should read this book.', ratedAt: new Date() }
    ]
  });

  console.log('Created ratings');

  console.log('\n✅ Database seeded successfully!');
  console.log('\nTest accounts:');
  console.log('Admin: admin@bookclub.com / password123');
  console.log('User 1: john@bookclub.com / password123');
  console.log('User 2: jane@bookclub.com / password123');
  console.log('User 3: bob@bookclub.com / password123\n');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
