import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingPreview } from './meeting-preview';

describe('MeetingPreview', () => {
  let component: MeetingPreview;
  let fixture: ComponentFixture<MeetingPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeetingPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(MeetingPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
