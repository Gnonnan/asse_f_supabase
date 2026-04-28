import { TestBed } from '@angular/core/testing';

import { NwRData } from './nw-r-data';

describe('NwRData', () => {
  let service: NwRData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NwRData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
