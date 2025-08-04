import express from 'express';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser'

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

const authenticate = (req, res, next) => {
    const token = req.cookies.token
    if(token){
        const username = jwt.verify(token, 'my-secret')
        req.username = username || null;
        next();
    }else{
        res.redirect('/login')
    }
};

app.get('/', authenticate, (req, res) => {
    const username = req.username
    res.render('home', { user: username });
});

app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === 'username' && password === 'password') {
        const token = jwt.sign({username, password}, 'my-secret', {
            expiresIn: '1h',
        })
        res.cookie('token', token, {
            httpOnly: true,
            expires: new Date(new Date().getTime() + 1000*60*60),
        })
        res.redirect('/');
    } else {
        res.render('login', { error: 'Invalid username or password' });
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie('token')
    res.redirect('/login');
});

app.listen(3000, () => {
    console.log(`Server running on port 3000`);
});