# Nails by Alex - Booking Website

A beautiful, responsive nail salon booking website with automated email notifications and appointment management.

## Features

- 🎨 5 navigation tabs: Home, Portfolio, About Me, Book with Me, Services
- 💅 Cute light pink theme throughout
- 📧 Automatic email notifications for booking requests
- ✅ Approve/Deny booking system via email links
- 📱 Fully responsive design
- 💖 Easy-to-use booking form with alternate date options

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Email Settings

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your email credentials:
   - **EMAIL_USER**: Your Gmail address (e.g., alex.kaulfuss3@gmail.com)
   - **EMAIL_PASSWORD**: Your Gmail App Password (see instructions below)
   - **ADMIN_EMAIL**: Email that receives booking notifications (can be different to avoid self-filtering)
   - **BASE_URL**: Your website URL (for local testing, use http://localhost:3000)

#### Getting a Gmail App Password:

1. Go to your Google Account settings (myaccount.google.com)
2. Enable 2-Step Verification under Security
3. Go to Security > 2-Step Verification > App passwords
4. Select "Mail" and your device
5. Copy the 16-character password and paste it in your `.env` file

### 3. Run the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 4. Access the Website

Open your browser and navigate to:
```
http://localhost:3000
```

## How It Works

### Booking Process:

1. **Customer submits booking** via the "Book with Me" form
2. **You receive an email** at your ADMIN_EMAIL address with:
   - Customer details
   - Requested date/time
   - Service type
   - Two buttons: "Approve" and "Reject"
3. **Customer receives confirmation** that their request was received
4. **You click a button** in the email to approve or deny
5. **Customer gets notified** via email with the final decision

### Email Workflow:

- **Approve**: Customer receives confirmation with booking details
- **Reject**: Customer is invited to choose alternative dates

## Project Structure

```
NailsbyAlex/
├── index.html          # Main HTML with all 5 tabs
├── styles.css          # Pink-themed styling
├── script.js           # Client-side JavaScript for tab navigation and form handling
├── server.js           # Node.js backend for email handling
├── package.json        # Node.js dependencies
├── .env                # Environment variables (create from .env.example)
├── .env.example        # Template for environment variables
└── README.md           # This file
```

## Customization

### Change Colors:
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary-pink: #FFB6C1;
    --accent-pink: #FF69B4;
    /* ... more colors ... */
}
```

### Add Portfolio Images:
Replace the placeholder divs in the Portfolio section of `index.html` with actual images.

### Update Services:
Edit the Services section in `index.html` to modify prices and descriptions.

### Modify About Me:
Update the About Me section in `index.html` with your personal information and credentials.

## Deployment

For production deployment:

1. Update `BASE_URL` in `.env` to your actual domain
2. Use a proper database instead of in-memory storage
3. Consider using a service like Heroku, Vercel, or DigitalOcean
4. Set up proper SSL certificates for HTTPS

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express
- **Email**: Nodemailer
- **Styling**: Custom CSS with gradient backgrounds and animations

## Support

For questions or issues, contact Alex at alex.kaulfuss3@gmail.com

---

Made with 💖 by Alex
