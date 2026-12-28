import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {PLATFORM_ID} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {HttpLoader} from './transloco.loader';
import {BUILD_VERSION} from '../../../../build-version';

describe('HttpLoader', () => {
  let loader: HttpLoader;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), {provide: PLATFORM_ID, useValue: 'browser'}],
    });
    loader = TestBed.inject(HttpLoader);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  for (const [language, file] of [
    ['pt-PT', 'pt-pt'],
    ['countries/pt-BR', 'countries/pt-br'],
    ['signedLanguagesShort/pt-PT', 'signedLanguagesShort/pt-pt'],
    ['en', 'en'],
  ]) {
    it(`loads ${language} from ${file}.json`, () => {
      const translation = {test: 'translated'};
      loader.getTranslation(language).subscribe(result => expect(result).toEqual(translation));
      http.expectOne(`assets/i18n/${file}.json?v=${BUILD_VERSION}`).flush(translation);
    });
  }
});

describe('HttpLoader during prerendering', () => {
  it('uses the same lowercase locale filename as the browser', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), {provide: PLATFORM_ID, useValue: 'server'}],
    });
    const loader = TestBed.inject(HttpLoader);
    const serverLoader = spyOn(loader, 'getTranslationServer').and.returnValue({test: 'translated'});
    loader.getTranslation('countries/pt-PT').subscribe();
    expect(serverLoader).toHaveBeenCalledOnceWith('countries/pt-pt');
  });
});
