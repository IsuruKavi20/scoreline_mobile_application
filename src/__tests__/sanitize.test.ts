import { mapTeam, mapTeams } from '../features/teams/mapTeam';
import type { TeamDto } from '../features/teams/types';
import { normaliseWebsite, safeHex, safeHttpsUrl, stripHtml } from '../lib/sanitize';

describe('sanitize helpers', () => {
  it('strips markup and decodes entities', () => {
    expect(stripHtml('<b>Arsenal</b> &amp; friends')).toBe('Arsenal & friends');
  });

  it('only allows https URLs', () => {
    expect(safeHttpsUrl('https://r2.thesportsdb.com/badge.png')).toBe('https://r2.thesportsdb.com/badge.png');
    expect(safeHttpsUrl('http://insecure.example.com/x.png')).toBeUndefined();
    expect(safeHttpsUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeHttpsUrl('')).toBeUndefined();
  });

  it('upgrades bare website domains to https and rejects other schemes', () => {
    expect(normaliseWebsite('www.arsenal.com')).toBe('https://www.arsenal.com');
    expect(normaliseWebsite('http://www.arsenal.com')).toBe('https://www.arsenal.com');
    expect(normaliseWebsite('javascript:alert(1)')).toBeUndefined();
  });

  it('accepts only 6-digit hex colours', () => {
    expect(safeHex('#EF0107')).toBe('#EF0107');
    expect(safeHex('red; background:url(x)')).toBeUndefined();
  });
});

describe('mapTeam', () => {
  const dto: TeamDto = {
    idTeam: '133604',
    strTeam: 'Arsenal',
    intFormedYear: '1892',
    strSport: 'Soccer',
    strLeague: 'English Premier League',
    strStadium: 'Emirates Stadium',
    strBadge: 'https://r2.thesportsdb.com/images/media/team/badge/arsenal.png',
    strFanart1: 'http://insecure/fanart.jpg',
    strColour1: '#EF0107',
    strWebsite: 'www.arsenal.com',
    strDescriptionEN: null,
  };

  it('normalises a raw API row into a safe Team', () => {
    expect(mapTeam(dto)).toEqual(
      expect.objectContaining({
        id: '133604',
        name: 'Arsenal',
        formedYear: 1892,
        stadium: 'Emirates Stadium',
        colour: '#EF0107',
        website: 'https://www.arsenal.com',
        fanart: undefined,
        description: undefined,
      }),
    );
  });

  it('drops rows without a valid id or name and removes duplicates', () => {
    expect(mapTeam({ ...dto, idTeam: '../etc' })).toBeNull();
    expect(mapTeam({ ...dto, strTeam: null })).toBeNull();
    expect(mapTeams([dto, dto])).toHaveLength(1);
    expect(mapTeams(null)).toEqual([]);
  });
});
