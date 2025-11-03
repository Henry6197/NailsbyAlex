const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static('.'));

// In-memory storage for pending bookings (in production, use a database)
const pendingBookings = new Map();

// Email transporter configuration
// You'll need to configure this with your email provider
const transporter = nodemailer.createTransport({
    service: 'gmail', // or another email service
    auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASSWORD // Your email app password
    }
});

// Log email configuration on startup
console.log('Email configured for:', process.env.EMAIL_USER);
console.log('App password length:', process.env.EMAIL_PASSWORD ? process.env.EMAIL_PASSWORD.length : 0);

// Format date for display
function formatDate(dateString) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// API endpoint to handle booking requests
app.post('/api/book', async (req, res) => {
    try {
        const { name, email, phone, service, date1, date2, message } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !service || !date1) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Generate unique booking ID
        const bookingId = uuidv4();

        // Store booking details
        pendingBookings.set(bookingId, {
            id: bookingId,
            name,
            email,
            phone,
            service,
            date1,
            date2,
            message,
            status: 'pending',
            createdAt: new Date()
        });

        // Create approval and rejection URLs
        const approveUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/approve/${bookingId}`;
        const rejectUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/reject/${bookingId}`;

        // Send email to Alex (you) with booking details
        const adminEmailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF0F3; border-radius: 10px;">
                <h2 style="color: #FF69B4; text-align: center;">💅 New Booking Request</h2>
                
                <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <h3 style="color: #FF69B4;">Customer Details:</h3>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Phone:</strong> ${phone}</p>
                    <p><strong>Service:</strong> ${service}</p>
                    <p><strong>Preferred Date:</strong> ${formatDate(date1)}</p>
                    ${date2 ? `<p><strong>Alternate Date:</strong> ${formatDate(date2)}</p>` : ''}
                    ${message ? `<p><strong>Additional Notes:</strong><br/>${message}</p>` : ''}
                </div>

                <div style="text-align: center; margin: 30px 0;">
                    <p style="font-size: 16px; margin-bottom: 20px;">Would you like to approve this booking?</p>
                    
                    <a href="${approveUrl}" style="display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; margin: 10px; font-weight: bold;">
                        ✓ Approve Booking
                    </a>
                    
                    <a href="${rejectUrl}" style="display: inline-block; background: #f44336; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; margin: 10px; font-weight: bold;">
                        ✗ Reject Booking
                    </a>
                </div>

                <p style="text-align: center; color: #666; font-size: 12px;">Booking ID: ${bookingId}</p>
            </div>
        `;

        // Send email to Admin
        const adminEmail = process.env.ADMIN_EMAIL || 'alex.kaulfuss3@gmail.com';
        try {
            console.log(`Sending admin email to ${adminEmail}...`);
            await transporter.sendMail({
                from: `"Nails by Alex Bookings" <${process.env.EMAIL_USER}>`,
                to: adminEmail,
                subject: `💅 NEW BOOKING: ${name} - ${service}`,
                html: adminEmailHtml
            });
            console.log(`✓ Admin email sent successfully to ${adminEmail}`);
        } catch (emailError) {
            console.error('✗ Failed to send admin email:', emailError);
            throw emailError; // Re-throw to stop the process
        }

        // Send confirmation email to customer
        const customerEmailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF0F3; border-radius: 10px;">
                <h2 style="color: #FF69B4; text-align: center;">💅 Booking Request Received</h2>
                
                <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <p>Hi ${name}!</p>
                    
                    <p>Thank you for your booking request at Nails by Alex! ✨</p>
                    
                    <p>I've received your request for a <strong>${service}</strong> on <strong>${formatDate(date1)}</strong>.</p>
                    
                    <p>I'll review your request and get back to you shortly with a confirmation or alternative time suggestions.</p>
                    
                    <p style="margin-top: 30px;">Looking forward to pampering your nails!</p>
                    
                    <p style="color: #FF69B4; font-weight: bold;">Alex 💖</p>
                </div>

                <p style="text-align: center; color: #666; font-size: 12px;">
                    If you need to make changes to your booking, please contact me directly.
                </p>
            </div>
        `;

        // Send customer confirmation
        try {
            console.log(`Sending customer email to ${email}...`);
            await transporter.sendMail({
                from: `"Nails by Alex" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: '💅 Booking Request Received - Nails by Alex',
                html: customerEmailHtml
            });
            console.log(`✓ Customer email sent successfully to ${email}`);
        } catch (emailError) {
            console.error('✗ Failed to send customer email:', emailError);
            // Continue anyway since admin email was sent
        }

        res.json({ success: true, bookingId });
    } catch (error) {
        console.error('Booking error:', error);
        res.status(500).json({ error: 'Failed to process booking request' });
    }
});

// API endpoint to approve a booking
app.get('/api/approve/:bookingId', async (req, res) => {
    try {
        const { bookingId } = req.params;
        const booking = pendingBookings.get(bookingId);

        if (!booking) {
            return res.status(404).send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                            .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                        </style>
                    </head>
                    <body>
                        <div class="message">
                            <h2 style="color: #f44336;">❌ Booking Not Found</h2>
                            <p>This booking may have already been processed or doesn't exist.</p>
                        </div>
                    </body>
                </html>
            `);
        }

        if (booking.status !== 'pending') {
            return res.send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                            .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                        </style>
                    </head>
                    <body>
                        <div class="message">
                            <h2 style="color: #FF9800;">⚠️ Already Processed</h2>
                            <p>This booking has already been ${booking.status}.</p>
                        </div>
                    </body>
                </html>
            `);
        }

        // Update booking status
        booking.status = 'approved';
        pendingBookings.set(bookingId, booking);

        // Send confirmation email to customer
        const confirmationEmailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF0F3; border-radius: 10px;">
                <h2 style="color: #4CAF50; text-align: center;">✓ Booking Confirmed!</h2>
                
                <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <p>Hi ${booking.name}!</p>
                    
                    <p>Great news! Your booking has been confirmed! 🎉</p>
                    
                    <div style="background: #E8F5E9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p><strong>Service:</strong> ${booking.service}</p>
                        <p><strong>Date & Time:</strong> ${formatDate(booking.date1)}</p>
                    </div>
                    
                    <p>I'm looking forward to seeing you! If you need to reschedule or have any questions, please don't hesitate to reach out.</p>
                    
                    <p style="margin-top: 30px;">See you soon!</p>
                    
                    <p style="color: #FF69B4; font-weight: bold;">Alex 💖</p>
                </div>
            </div>
        `;

        await transporter.sendMail({
            from: `"Nails by Alex" <${process.env.EMAIL_USER}>`,
            to: booking.email,
            subject: '✅ Appointment Confirmed - Nails by Alex',
            html: confirmationEmailHtml
        });

        res.send(`
            <html>
                <head>
                    <style>
                        body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                        .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                        .success { color: #4CAF50; }
                    </style>
                </head>
                <body>
                    <div class="message">
                        <h2 class="success">✓ Booking Approved!</h2>
                        <p>The customer has been notified via email about their confirmed appointment.</p>
                        <p><strong>${booking.name}</strong> on ${formatDate(booking.date1)}</p>
                    </div>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Approval error:', error);
        res.status(500).send('Error processing approval');
    }
});

// API endpoint to reject a booking
app.get('/api/reject/:bookingId', async (req, res) => {
    try {
        const { bookingId } = req.params;
        const booking = pendingBookings.get(bookingId);

        if (!booking) {
            return res.status(404).send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                            .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                        </style>
                    </head>
                    <body>
                        <div class="message">
                            <h2 style="color: #f44336;">❌ Booking Not Found</h2>
                            <p>This booking may have already been processed or doesn't exist.</p>
                        </div>
                    </body>
                </html>
            `);
        }

        if (booking.status !== 'pending') {
            return res.send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                            .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                        </style>
                    </head>
                    <body>
                        <div class="message">
                            <h2 style="color: #FF9800;">⚠️ Already Processed</h2>
                            <p>This booking has already been ${booking.status}.</p>
                        </div>
                    </body>
                </html>
            `);
        }

        // Update booking status
        booking.status = 'rejected';
        pendingBookings.set(bookingId, booking);

        // Send rejection email to customer
        const rejectionEmailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFF0F3; border-radius: 10px;">
                <h2 style="color: #FF69B4; text-align: center;">Booking Update</h2>
                
                <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <p>Hi ${booking.name},</p>
                    
                    <p>Thank you for your interest in booking with Nails by Alex!</p>
                    
                    <p>Unfortunately, I'm not available at your requested time on <strong>${formatDate(booking.date1)}</strong>.</p>
                    
                    ${booking.date2 ? `<p>I'm also unable to accommodate your alternate date of ${formatDate(booking.date2)}.</p>` : ''}
                    
                    <p>Please feel free to submit another booking request with different dates, and I'll do my best to accommodate you! 💖</p>
                    
                    <p style="margin-top: 30px;">Looking forward to working with you soon!</p>
                    
                    <p style="color: #FF69B4; font-weight: bold;">Alex</p>
                </div>
            </div>
        `;

        await transporter.sendMail({
            from: `"Nails by Alex" <${process.env.EMAIL_USER}>`,
            to: booking.email,
            subject: '📅 Booking Update - Nails by Alex',
            html: rejectionEmailHtml
        });

        res.send(`
            <html>
                <head>
                    <style>
                        body { font-family: Arial; text-align: center; padding: 50px; background: #FFF0F3; }
                        .message { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; }
                    </style>
                </head>
                <body>
                    <div class="message">
                        <h2 style="color: #f44336;">Booking Declined</h2>
                        <p>The customer has been notified and invited to choose alternative dates.</p>
                        <p><strong>${booking.name}</strong></p>
                    </div>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Rejection error:', error);
        res.status(500).send('Error processing rejection');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to view the website`);
});
