# Elder Buddy - Elderly Support Web System

A web application designed to provide support and assistance to elderly individuals through an intuitive interface and AI-powered features.

## Features

- **AI-Powered Chat Assistance**: Get help and answers to common questions
- **Easy-to-Use Interface**: Designed with elderly users in mind
- **Email Notifications**: Stay connected with caregivers and family members
- **Responsive Design**: Works on various devices and screen sizes

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- OpenAI API key
- Resend API key (for email functionality)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd AntiElderBuddy
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key
   RESEND_API_KEY=your_resend_api_key
   ```

## Running the Application

1. Start the development server:
   ```bash
   npm run dev
   ```
   This will start the server with nodemon for automatic reloading.

2. For production:
   ```bash
   npm start
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3004
   ```

## Project Structure

- `server.js` - Main server file with API endpoints
- `public/` - Frontend files (HTML, CSS, JavaScript)
- `.env` - Environment variables (not committed to version control)
- `package.json` - Project dependencies and scripts

## Technologies Used

- **Backend**: Node.js, Express
- **Frontend**: HTML, CSS, JavaScript
- **AI**: OpenAI API
- **Email**: Resend
- **Development**: Nodemon for hot-reloading

## Environment Variables

- `PORT` - Port number the server will run on (default: 3004)
- `OPENAI_API_KEY` - Your OpenAI API key
- `RESEND_API_KEY` - Your Resend API key for sending emails

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For any questions or feedback, please open an issue in the repository.
