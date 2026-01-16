const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


const dataDir = path.join(__dirname, 'data');
const permitsFile = path.join(dataDir, 'permits.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

if (!fs.existsSync(permitsFile)) {
  fs.writeFileSync(permitsFile, JSON.stringify([]));
}


function readPermits() {
  const data = fs.readFileSync(permitsFile, 'utf8');
  return JSON.parse(data);
}

function writePermits(permits) {
  fs.writeFileSync(permitsFile, JSON.stringify(permits, null, 2));
}

function generatePermitId() {
  return 'SP' + Date.now().toString().slice(-8);
}


app.get('/', (req, res) => {
  const permits = readPermits();
  const stats = {
    total: permits.length,
    pending: permits.filter(p => p.status === 'Pending Review').length,
    approved: permits.filter(p => p.status === 'Approved').length,
    rejected: permits.filter(p => p.status === 'Rejected').length
  };
  
  res.render('portal', { 
    title: 'Student Permit Portal',
    stats: stats
  });
});

app.post('/submit-permit', (req, res) => {
  const permitData = {
    permitId: generatePermitId(),
    fullName: req.body.fullName,
    studentId: req.body.studentId,
    email: req.body.email,
    phone: req.body.phone,
    course: req.body.course,
    department: req.body.department,
    semester: req.body.semester,
    permitType: req.body.permitType,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    reason: req.body.reason,
    urgency: req.body.urgency,
    submittedOn: new Date().toISOString(),
    status: 'Pending Review',
    remarks: 'Under review by authorities'
  };

  const permits = readPermits();
  permits.push(permitData);
  writePermits(permits);

  res.render('permit-success', {
    title: 'Application Submitted',
    permit: permitData
  });
});

app.get('/track', (req, res) => {
  const permits = readPermits();
  res.render('track', {
    title: 'Track Your Application',
    permits: permits.reverse()
  });
});

app.get('/api/search/:id', (req, res) => {
  const permits = readPermits();
  const permit = permits.find(p => 
    p.permitId.toLowerCase() === req.params.id.toLowerCase() ||
    p.studentId.toLowerCase() === req.params.id.toLowerCase()
  );
  
  if (permit) {
    res.json({ success: true, permit: permit });
  } else {
    res.json({ success: false, message: 'No permit found' });
  }
});

app.listen(PORT, () => {
  console.log(`Student Permit Portal running at http://localhost:${PORT}`);
});