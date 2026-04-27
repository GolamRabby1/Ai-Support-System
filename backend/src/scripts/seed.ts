import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Run: npx ts-node src/scripts/seed.ts

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai_support');
  console.log('Connected to MongoDB');

  // Dynamically import models
  const { User } = await import('../models/User');
  const { FAQ } = await import('../models/FAQ');

  // Clear existing data
  await User.deleteMany({});
  await FAQ.deleteMany({});

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: adminPassword,
    role: 'admin',
  });
  console.log('✅ Admin created:', admin.email);

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await User.create({
    name: 'John Doe',
    email: 'user@example.com',
    password: userPassword,
    role: 'user',
  });
  console.log('✅ User created:', user.email);

  // Create FAQs
  const faqs = [
    {
      question: 'How do I reset my password?',
      answer: 'To reset your password:\n1. Click "Forgot Password" on the login page\n2. Enter your registered email address\n3. Check your email for a reset link\n4. Click the link and enter a new password\n\nThe reset link expires after 24 hours.',
      category: 'Account',
      keywords: ['password', 'reset', 'forgot', 'login', 'access'],
      createdBy: admin._id,
    },
    {
      question: 'What are your business hours?',
      answer: 'Our support team is available:\n- Monday to Friday: 9 AM – 6 PM (EST)\n- Saturday: 10 AM – 2 PM (EST)\n- Sunday: Closed\n\nFor urgent issues outside these hours, use our AI chat which is available 24/7.',
      category: 'General',
      keywords: ['hours', 'availability', 'support', 'open', 'schedule'],
      createdBy: admin._id,
    },
    {
      question: 'How do I cancel my subscription?',
      answer: 'To cancel your subscription:\n1. Log in to your account\n2. Go to Settings → Billing\n3. Click "Cancel Subscription"\n4. Follow the confirmation steps\n\nYou will retain access until the end of your current billing period. No refunds for partial months.',
      category: 'Billing',
      keywords: ['cancel', 'subscription', 'billing', 'refund', 'stop'],
      createdBy: admin._id,
    },
    {
      question: 'How do I track my order?',
      answer: 'You can track your order by:\n1. Logging in to your account\n2. Going to "My Orders"\n3. Clicking on the specific order\n4. Viewing real-time tracking information\n\nYou will also receive email updates at each shipping milestone. Tracking typically activates within 24 hours of shipment.',
      category: 'Orders',
      keywords: ['track', 'order', 'shipping', 'delivery', 'package', 'status'],
      createdBy: admin._id,
    },
    {
      question: 'Do you offer refunds?',
      answer: 'Yes, we offer refunds under the following conditions:\n- Physical products: Within 30 days of delivery in original condition\n- Digital products: Within 7 days if not downloaded/activated\n- Subscriptions: Pro-rated refund within 48 hours of billing\n\nTo request a refund, contact our support team with your order number.',
      category: 'Billing',
      keywords: ['refund', 'money back', 'return', 'reimbursement'],
      createdBy: admin._id,
    },
    {
      question: 'How do I update my payment information?',
      answer: 'To update your payment details:\n1. Log in and go to Account Settings\n2. Select "Billing & Payments"\n3. Click "Update Payment Method"\n4. Enter your new card details\n5. Click Save\n\nAll payment data is encrypted using SSL. We never store your full card number.',
      category: 'Billing',
      keywords: ['payment', 'credit card', 'billing', 'update', 'method'],
      createdBy: admin._id,
    },
    {
      question: 'How do I contact a human agent?',
      answer: 'You can reach a human support agent through:\n- **Live Chat**: Available Mon-Fri 9AM-6PM EST\n- **Email**: support@example.com (response within 24 hours)\n- **Phone**: +1-800-SUPPORT (Mon-Fri 9AM-5PM EST)\n\nFor complex issues, our AI will automatically create a support ticket and route it to the right team.',
      category: 'General',
      keywords: ['human', 'agent', 'person', 'contact', 'live chat', 'phone', 'email'],
      createdBy: admin._id,
    },
    {
      question: 'Can I change my account email?',
      answer: 'Yes, to change your account email:\n1. Go to Account Settings → Profile\n2. Click on your current email address\n3. Enter your new email\n4. Enter your current password to confirm\n5. Check your new email for a verification link\n\nNote: Your old email will remain active until the new one is verified.',
      category: 'Account',
      keywords: ['email', 'change', 'update', 'account', 'profile'],
      createdBy: admin._id,
    },
  ];

  await FAQ.insertMany(faqs);
  console.log(`✅ ${faqs.length} FAQs created`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('📧 Admin: admin@example.com / admin123');
  console.log('📧 User:  user@example.com / user123');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
