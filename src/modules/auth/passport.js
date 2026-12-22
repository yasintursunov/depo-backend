import passport from 'passport';
import { Strategy } from 'passport-google-oauth20';
import { config } from '../../config.js';
import { find } from '../user/service.js';
import { fromGoogle } from './service.js';

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => find(id).then((user) => done(null, user || false), done));
passport.use(
  new Strategy(
    {
      clientID: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
      callbackURL: config.GOOGLE_CALLBACK_URL,
      state: true,
    },
    (_access, _refresh, profile, done) => {
      fromGoogle(profile).then(
        (user) => done(null, user),
        (err) => (err.status === 403 ? done(null, false) : done(err)),
      );
    },
  ),
);
export default passport;
