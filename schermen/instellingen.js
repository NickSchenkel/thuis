// Nog te bouwen: instellingen, huishouden, samen delen en de eerste start. Oude werking: app.js op main.
import {$,begin} from '../gegevens.js';
import {doe} from '../basis.js';
export const welkom=()=>{$('app').innerHTML='<div class="in" style="padding-top:80px"><h1>Thuis</h1><button class="btn wide" style="margin-top:24px" data-a="nieuwbegin">Nieuw begin</button></div>'};
export const acties={nieuwbegin(){begin();doe('start')}};
