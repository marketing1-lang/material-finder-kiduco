// Exact excerpts from official publicly delivered calculator.js; original source lines 504-637,5718-5739,5767-5777.
	var tempvon = parseInt($('#dichtung_temperatur_von_input').val());
	var tempbis = parseInt($('#dichtung_temperatur_bis_input').val());
	var bdruck = parseFloat($('#dichtung_betriebsdruck_input').val());
	
	if(data != 'no data' && data != null && data.length > 0) {
		$.each(data, function(key,value) {
			var zwischenx1 = "";
			var zwischeny1 = "";
			
			var zwischenx2 = "";
			var zwischeny2 = "";
			
			var zwischenx3 = "";
			var zwischeny3 = "";
			
			var zwischenx4 = "";
			var zwischeny4 = "";
			
			var tempDefaultX1 = "";
			var tempDefaultX2 = "";
			var tempDefaultY1 = "";
			var tempDefaultY2 = "";
			var tempDefault = false;

			var show = true;
			
			var start = value.koords;
			var end = reverse(value.koords);
				
			if(bdruck != 0) {
		
				$.each(start, function(key2, value2) {
						
					var val2x = parseInt(value2.x);
					var val2y = parseInt(value2.y);
						
					if((val2x == 0 && val2y == 0 && isImperial == 'false') || (val2x == 32 && val2y == 0 && isImperial == 'true')) {
							
					} else if(zwischenx1 === '' && val2x <= tempvon) {
						zwischenx1 = val2x;
						zwischeny1 = val2y;
					} else if(val2x < tempvon) {
						zwischenx1 = val2x;
						zwischeny1 = val2y;
					} 
						
					if((val2x == 0 && val2y == 0 && isImperial == 'false') || (val2x == 32 && val2y == 0 && isImperial == 'true')) {
												
					} else if(zwischenx3 === '' && val2x < tempbis) {
						zwischenx3 = val2x;
						zwischeny3 = val2y;
					} else if(val2x < tempbis) {
						zwischenx3 = val2x;
						zwischeny3 = val2y;							
					}

				
					if((tempvon == 0 && tempbis == 0) || (isImperial == 'true' && tempvon == 32 && tempbis == 32)) {
						if((val2x == 0) || (val2x == 32) && tempDefault == false) {

							
							tempDefault = true;
								
							tempDefaultX1 = val2x;
							tempDefaultY1 = val2y;

							var newIndex = key2;

							if(start[newIndex+1]) {
								tempDefaultX2 = parseInt(start[newIndex+1].x);
								tempDefaultY2 = parseInt(start[newIndex+1].y);
							}							
						}
					}
				});

				$.each(end, function(key2, value2) {
					var val2x = parseInt(value2.x);
					var val2y = parseInt(value2.y);

					if((val2x == 0 && val2y == 0 && isImperial == 'false') || (val2x == 32 && val2y == 0 && isImperial == 'true')) {
							
					} else if(zwischenx2 === '' && val2x >= tempvon) {
						zwischenx2 = val2x;
						zwischeny2 = val2y;
					} else if(val2x >= tempvon) {
						zwischenx2 = val2x;
						zwischeny2 = val2y;
					} 
									
					if((val2x == 0 && val2y == 0 && isImperial == 'false') || (val2x == 32 && val2y == 0 && isImperial == 'true')) {
							
					} else if(zwischenx4 === '' && val2x >= tempbis) {
						zwischenx4 = val2x;
						zwischeny4 = val2y;
					} else if(val2x >= tempbis) {
						zwischenx4 = val2x;
						zwischeny4 = val2y;
					}
				});
		
				
				if(zwischenx1 !== '' && zwischenx2 !== '' && zwischenx3 !== '' && zwischenx4 !== '' && zwischeny1 !== '' && zwischeny2 !== '' && zwischeny3 !== '' && zwischeny4 !== '') {
					var vondruck = interpol(tempvon, zwischenx1, zwischenx2, zwischeny1, zwischeny2);
					var bisdruck = interpol(tempbis, zwischenx3, zwischenx4, zwischeny3, zwischeny4);

					if(bdruck > vondruck || bdruck > bisdruck) {
						show = false;					
					}	
				} else if(tempDefaultX1 !== '' && tempDefaultX2 !== '' && tempDefaultY1 !== '' && tempDefaultY2 !== '') {
					var defaultDruck = interpol(tempvon, tempDefaultX1, tempDefaultX2, tempDefaultY1, tempDefaultY2);
					
					if(bdruck > defaultDruck) {
						show = false;					
					}	
				} else {
					show = false;	
				}
				
			} else {
				show = true;
			}

			if(tempvon >= value.tmin) {
				//show = true;
			} else {
				show = false;
			}

			if(value.qua_Nr != '' && value.qua_Nr != null && value.qua_Bezeichnung != '' && value.qua_Bezeichnung != null && show == true) {
				output += '<option value="' + value.qua_Nr + '" data-dicken="' + value.dicken + '" data-dicken-label="' + value.dicken_label + '" data-link="' + value.link + '" data-link-en="' + value.linkEn + '" data-beschr1="' + value.beschreibung_1 + '" data-beschr2="' + value.beschreibung_2 + '" data-beschr3="' + value.beschreibung_3 + '">' + value.qua_Bezeichnung + '</option>';	
			}			
		});		
	}

function interpol(iTemp, iTemp_1, iTemp_2, siDruck_1, siDruck_2) {
	
	var siSteigg = 0;
	var siAddWert = 0;
	var p_siInterpolDruck;
	
	if(iTemp == iTemp_1) {
		p_siInterpolDruck = siDruck_1;
	} else if(iTemp == iTemp_2) {
		p_siInterpolDruck = siDruck_2;
	} else {
		siSteigg = (siDruck_2 - siDruck_1) / (iTemp_2 - iTemp_1);
		siAddWert = siDruck_1 - (siSteigg * iTemp_1);
		p_siInterpolDruck = (siSteigg * iTemp) + siAddWert;
		if(p_siInterpolDruck < 0) {
			p_siInterpolDruck = 0
		}
	}
	
	return p_siInterpolDruck;
}

function spinner() {
	var opts = {

function reverse(items, func){
    var reversed = Array();
    for( var key in items ){
        reversed.unshift(items[key]);
    }
    if( func ){
        for( var key in reversed ){
            func(key, reversed[key]);
        }
    }
    return reversed;
}