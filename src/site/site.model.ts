import { InjectionToken } from '@angular/core';

export type SiteArea = 'hardware' | 'software';

/** Public origins only. No customer records, passwords or service credentials. */
export interface SiteConfiguration {
  readonly area: SiteArea;
  readonly hardwareOrigin: string;
  readonly softwareOrigin: string;
}

export const SITE_CONFIGURATION = new InjectionToken<SiteConfiguration>('SITE_CONFIGURATION');

export { validateOrigin } from './origin';
