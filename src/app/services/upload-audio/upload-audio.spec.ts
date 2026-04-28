import { TestBed } from '@angular/core/testing';

import { UploadAudio } from './upload-audio';

describe('UploadAudio', () => {
  let service: UploadAudio;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UploadAudio);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
