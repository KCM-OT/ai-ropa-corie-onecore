import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { runPrototypeReset } from './app/data/prototype-reset';

// Data Mapping's "Clear Data" opens this app at /#prototype-reset=1: clear the
// saved data before any store reads it, and don't start the app.
if (!runPrototypeReset()) {
  bootstrapApplication(App, appConfig)
    .catch((err) => console.error(err));
}
