import app from './app.js';
import { config } from './config.js';

app.listen(config.PORT, () => console.log('Depo API listening on port', config.PORT));
