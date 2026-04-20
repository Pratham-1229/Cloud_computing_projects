# Student Record Management System

Full-stack Student Record Management System built with Node.js, Express, MongoDB Atlas, and Vanilla HTML/CSS/JS.

## Tech Stack
- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js + Express.js
- Database: MongoDB Atlas (Mongoose ODM)

## Local Run
1. Install dependencies:

```bash
npm install
```

2. Update environment variables in `.env`.

3. Start app:

```bash
npm start
```

4. Seed sample data:

```bash
npm run seed
```

App URL:
- http://localhost:5000/login.html

---

## AWS EC2 Deployment (Amazon Linux 2, Node.js 18)

### 1. Connect to EC2
From your local machine:

```bash
ssh -i /path/to/your-key.pem ec2-user@<EC2_PUBLIC_IP>
```

### 2. Update system packages
On EC2:

```bash
sudo yum update -y
```

### 3. Install Node.js 18 and build tools
On EC2:

```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs git gcc-c++ make
node -v
npm -v
```

### 4. Copy project to EC2
Option A: Clone from GitHub

```bash
git clone <YOUR_REPOSITORY_URL>.git
cd student-management-system
```

Option B: Copy from local machine using SCP (run locally)

```bash
scp -i /path/to/your-key.pem -r /path/to/student-management-system ec2-user@<EC2_PUBLIC_IP>:~
```

Then on EC2:

```bash
cd ~/student-management-system
```

### 5. Install project dependencies
On EC2:

```bash
npm install --production
```

### 6. Configure environment variables
Create/edit `.env` on EC2:

```bash
cat > .env << 'EOF'
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/studentdb?retryWrites=true&w=majority
JWT_SECRET=<strong-secret-key>
NODE_ENV=production
DEFAULT_ADMIN_EMAIL=admin@school.com
DEFAULT_ADMIN_PASSWORD=Admin@1234
EOF
```

Important:
- In MongoDB Atlas, allow your EC2 public IP in Network Access.
- Create a database user in Atlas with readWrite access.

### 7. Seed data (optional)
On EC2:

```bash
npm run seed
```

### 8. Start app with PM2
Install PM2 globally and run app:

```bash
sudo npm install -g pm2
pm2 start server.js --name student-management
pm2 status
```

### 9. Enable PM2 auto-start on reboot
On EC2:

```bash
pm2 startup systemd
```

Run the command printed by PM2 (it includes `sudo env PATH=... pm2 startup ...`), then run:

```bash
pm2 save
```

### 10. Open port in AWS Security Group
In AWS Console, EC2 Security Group inbound rules:
- Allow TCP 5000 from your IP or `0.0.0.0/0` (for testing)
- Allow TCP 22 for SSH

Then access:
- http://<EC2_PUBLIC_IP>:5000/login.html

---

## Optional: Nginx Reverse Proxy (Port 80)

### 1. Install and start Nginx

```bash
sudo amazon-linux-extras install nginx1 -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 2. Configure reverse proxy

```bash
sudo tee /etc/nginx/conf.d/student-management.conf > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
```

### 3. Test and reload Nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Now access:
- http://<EC2_PUBLIC_IP>/login.html

---

## Useful Operations
### View logs

```bash
pm2 logs student-management
```

### Restart app

```bash
pm2 restart student-management
```

### Stop app

```bash
pm2 stop student-management
```

### Check process list

```bash
pm2 list
```

### Update app after code changes

```bash
cd ~/student-management-system
git pull
npm install --production
pm2 restart student-management
```

## Default Admin
- Email: admin@school.com
- Password: Admin@1234

Change default admin credentials immediately in production.
