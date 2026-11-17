var tempMinValue = null;
var tempMaxValue = null;
var betriebsdruckValue = null;
var loadDataObj = null;
var loadPage = false;
var dialogspam = 0;
var texteFromDB = [];
var meldungenFromDB = [];
var pVersion = '1.15';

function createTabs() {

	var selector = '#novadisc-tabs';

	$( selector )
        .find( "ul a" ).each( function() {
            var href = $( this ).attr( "href" ),
                newHref = window.location.protocol + "//" + window.location.hostname + 
                    window.location.pathname + href;

            if ( href.indexOf( "#" ) == 0 ) {
                $( this ).attr( "href", newHref );
            }
        })
    $( selector ).tabs();

	$('#auslegung_verpresste_dichtungsbreite input.vd').attr('readyonly');
	$('#auslegung_verpresste_dichtungsbreite input.vd').addClass('readyonly');
}

function getAndSetLanguageFromCookie(getlanguageLink) {	
	$.ajax({
		url: getlanguageLink,
		type: 'POST',
		data: {getLanguage: true},
	}).done(function(data_load) {

		var data = JSON.parse(data_load);

		if(data.country == 'undefined' || data.medialist == 'undefined' || data.country == null || data.medialist == null) {
			getAndBuildLanguagesSelect(countryAndLanguageLink, 321, 'de', data.asian, data.imperial);
		} else {
			getAndBuildLanguagesSelect(countryAndLanguageLink, data.country, data.medialist, data.asian, data.imperial);	
		}

	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function getTexte() { 
	
	var textIDs = [161,162,163,164,165];
	var meldungIDs = [1,5,7];

	$.ajax({
		url: texteLink,
		type: 'POST',
		data: {getTexte: true, lang: getMediaListLanguage(), textID: textIDs, meldungID: meldungIDs},
	}).done(function(data_load) {

		var data = JSON.parse(data_load);

		if(data != 'no data' && data.meldungen != null && data.meldungen.length > 0) {
			$.each(data.meldungen, function(key,value) {
				meldungenFromDB[value.id] = value.txt;
			});
		}	

		if(data != 'no data' && data.texte != null && data.texte.length > 0) {
			$.each(data.texte, function(key,value) {
				texteFromDB[value.id] = value.txt;
			});			
		}	

	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function getAndBuildLanguagesSelect(countryAndLanguageLink, country, medialist, asian, imperial) {
	if(countryAndLanguageLink && countryAndLanguageLink != '') {
		$.ajax({
			url: countryAndLanguageLink,
			type: 'POST',
		}).done(function(data_load) {	

			var data = JSON.parse(data_load);
			
			buildCountriesSelect(data['countries'],country);
			buildMedialistSelect(data['activeLanguages'],medialist);

			if(asian == 'true' && asian && asian != '') {
				$('#asian-chars .asian-input').prop("checked", true);
			} else {
				$('#asian-chars .asian-input').prop("checked", false);
			}

			if(imperial == 'true' && imperial && imperial != '') {
				$('#imperial-units .imperial-input').prop("checked", true);
			} else {
				$('#imperial-units .imperial-input').prop("checked", false);
			}

			setAsianChars();
			setImperialUnits();

			if(data['dbversion'] && data['dbversion'] != '') {
				$('#dbversion .addText').text(data['dbversion']);
				$('#dbversion .addTextInput').val(data['dbversion']);
			}
			
			setFields();
		}).fail(function() {
			console.log('Fehler');
			return false;
		});
	} else {
		console.log('Fehler');
	}	
}

function getMediaListLanguage() {
	if($('#navigation-language li.active a').attr('data-lang') == 'es') {
		return 'sp';
	} else {
		return $('#navigation-language li.active a').attr('data-lang');
	}
}

function getMediaListGroup() {
	return $('#select-country select option:selected').attr('data-grp');
}

function getTranslation(str) {
	
	var wordArray = [];
	
	wordArray['Keine'] = [];
	wordArray['Keine']['de'] = 'Keine';
	wordArray['Keine']['en'] = 'None';
	wordArray['Keine']['fr'] = 'Aucun';
	wordArray['Keine']['sp'] = 'Ninguno';
	
	wordArray['Temp'] = [];
	wordArray['Temp']['de'] = "'Temp. von' muss kleiner als 'Temp. bis' sein.";
	wordArray['Temp']['en'] = "'Temperature from' must be lower than 'Temperature to'";
	wordArray['Temp']['fr'] = "'Temp. de' doit être inférieure à 'Temp. à'";
	wordArray['Temp']['sp'] = "El límite inferior de temperatura tiene que ser menor que el superior";
	
	wordArray['DichtungNach1'] = [];
	wordArray['DichtungNach1']['de'] = 'Flachdichtung EN 1514-1';
	wordArray['DichtungNach1']['en'] = 'Flatseal EN 1514-1';
	wordArray['DichtungNach1']['fr'] = 'Joint plat EN 1514-1';
	wordArray['DichtungNach1']['sp'] = 'Junpa plana EN 1514-1';
	
	wordArray['DichtungNach2'] = [];
	wordArray['DichtungNach2']['de'] = 'Spiraldichtung EN 1514-2';
	wordArray['DichtungNach2']['en'] = 'Spiral-wound Gasket EN 1514-2';
	wordArray['DichtungNach2']['fr'] = 'Joint spiralé EN 1514-2';
	wordArray['DichtungNach2']['sp'] = 'Juntas Espirometálicas EN 1514-2';
	
	wordArray['DichtungNach6'] = [];
	wordArray['DichtungNach6']['de'] = 'Kammprofildichtung EN 1514-6';
	wordArray['DichtungNach6']['en'] = 'Grooved Gasket EN 1514-6';
	wordArray['DichtungNach6']['fr'] = 'Joint strié EN 1514-6';
	wordArray['DichtungNach6']['sp'] = 'Junta camprofile EN 1514-6';
	
	wordArray['Faktor'] = [];
	wordArray['Faktor']['de'] = '8.8-Faktor';
	wordArray['Faktor']['en'] = '8.8 factor';
	wordArray['Faktor']['fr'] = 'Facteur 8.8';
	wordArray['Faktor']['sp'] = 'Factor para 8.8';
	
	wordArray['Handloch'] = [];
	wordArray['Handloch']['de'] = 'Handloch';
	wordArray['Handloch']['en'] = 'Handhole';
	wordArray['Handloch']['fr'] = 'Trou de poing';
	wordArray['Handloch']['sp'] = 'Agujero de mano';
	
	wordArray['Kopfloch'] = [];
	wordArray['Kopfloch']['de'] = 'Kopfloch';
	wordArray['Kopfloch']['en'] = 'Headhole';
	wordArray['Kopfloch']['fr'] = 'Trou de tête';
	wordArray['Kopfloch']['sp'] = 'Agujero de testero';
	
	wordArray['Mannloch'] = [];
	wordArray['Mannloch']['de'] = 'Mannloch';
	wordArray['Mannloch']['en'] = 'Manhole';
	wordArray['Mannloch']['fr'] = "Trou de d'homme";
	wordArray['Mannloch']['sp'] = 'Agujero de hombre';
	
	wordArray['bis'] = [];
	wordArray['bis']['de'] = 'bis';
	wordArray['bis']['en'] = 'to';
	wordArray['bis']['fr'] = 'à';
	wordArray['bis']['sp'] = 'hasta';			
	
	wordArray['changeLanguage'] = [];
	wordArray['changeLanguage']['de'] = "Durch das wechseln der Sprache wird ein neuladen der Seite bewirkt und Ihre Einstellungen werden zurückgesetzt.<br /><br />Möchten Sie die Sprache wirklich wechseln?";
	wordArray['changeLanguage']['en'] = "Changing the language will effect a reload of the page and consequently your settings will be reset to standard.<br /><br />Do you really want to change the language?";
	wordArray['changeLanguage']['fr'] = "Changer de langue provoque un rechargement de la page, ce qui mène à une remise à zéro de tous vos réglages.<br /><br />Voulez-vous vraiment changer la langue?";
	wordArray['changeLanguage']['sp'] = "Cambiar el idioma provoca la recarga de la página y por consecuencia todos sus ajustes se borran.<br /><br />Usted realmente desea cambiar el idioma?";
		
	wordArray['changeImperial'] = [];
	wordArray['changeImperial']['de'] = "Durch das an/abwählen der imperialen Einheiten wird ein Neuladen der Seite bewirkt und Ihre Einstellungen werden zurückgesetzt.<br /><br />Möchten Sie wirklich wechseln?";
	wordArray['changeImperial']['en'] = "Selecting / deselecting Imperial units will effect a reload of the page and consequently your settings will be reset to standard.<br /><br />Do you really want to change?";
	wordArray['changeImperial']['fr'] = "La sélection / désélection des unités impériales provoque un rechargement de la page, ce qui mène à une remise à zéro de tous vos réglages.<br /><br />Voulez-vous vraiment changer?";
	wordArray['changeImperial']['sp'] = "Seleccionar / deseleccionar las unidades imperiales provoca la recarga de la página y por consecuencia todos sus ajustes se borran.<br /><br />¿Usted realmente desea cambiar?";
	
	wordArray['ok'] = [];
	wordArray['ok']['de'] = "Ok";
	wordArray['ok']['en'] = "Ok";
	wordArray['ok']['fr'] = "Bien";
	wordArray['ok']['sp'] = "Bueno";
		
	wordArray['cancel'] = [];
	wordArray['cancel']['de'] = "Abbrechen";
	wordArray['cancel']['en'] = "Cancel";
	wordArray['cancel']['fr'] = "Abandonner";
	wordArray['cancel']['sp'] = "Abortar";
	
	wordArray['loadfile'] = [];
	wordArray['loadfile']['de'] = "Projekt laden";
	wordArray['loadfile']['en'] = "load project";
	wordArray['loadfile']['fr'] = "charger projet";
	wordArray['loadfile']['sp'] = "cargar proyecto";

	wordArray['temperatureLabel'] = [];
	wordArray['temperatureLabel']['de'] = "Temperatur";
	wordArray['temperatureLabel']['en'] = "Temperature";
	wordArray['temperatureLabel']['fr'] = "Température";
	wordArray['temperatureLabel']['sp'] = "Temperatura";

	wordArray['pressureLabel'] = [];
	wordArray['pressureLabel']['de'] = "Druck";
	wordArray['pressureLabel']['en'] = "Pressure";
	wordArray['pressureLabel']['fr'] = "Pression";
	wordArray['pressureLabel']['sp'] = "Presión";

	return wordArray[str][getMediaListLanguage()];
}




function getUnit(unit) {
	var out = [];

	out['temp'] = [];
	out['temp'][false] = '°C';
	out['temp'][true] = '°F';

	out['druck'] = [];
	out['druck'][false] = 'bar';
	out['druck'][true] = 'psi';

	out['nmm2'] = [];
	out['nmm2'][false] = 'N/mm²';
	out['nmm2'][true] = 'psi';

	out['mm'] = [];
	out['mm'][false] = 'mm';
	out['mm'][true] = 'in';

	return out[unit][isImperial];
}

function buildCountriesSelect(lang,actLang) {
	
	var output = '<select name="tx_novadisc_selector[novadisc][laender_country]">';
	
	if(lang != 'no data' && lang != null && lang.length > 0) {
		$.each(lang, function(key,value) {
			if(value.lae_ID == actLang) {
				output += '<option selected="selected" value="' + value.lae_ID + '" data-grp="' + value.lae_Gruppe + '" data-medien="' + value.lae_MedienSprache + '">' + value.lae_Bezeichnung + '</option>';
			} else {
				output += '<option value="' + value.lae_ID + '" data-grp="' + value.lae_Gruppe + '" data-medien="' + value.lae_MedienSprache + '">' + value.lae_Bezeichnung + '</option>';
			}
		});
	}
	output += '</select>';
	
	$('#select-country .input-row').html(output);
	
	changeCountriesSelect();	
}

function buildMedialistSelect(lang,actLang) {
	var output = '<select name="tx_novadisc_selector[novadisc][laender_medialist]">';
	
	if(lang != 'no data' && lang != null && lang.length) {
		$.each(lang, function(key,value) {			
			if(value.lshort == actLang) {
				output += '<option selected="selected" value="' + value.lshort + '" data-lang-long="' + value.llong + '">' + value.lshort + '</option>';
			} else {
				output += '<option value="' + value.lshort + '" data-lang-long="' + value.llong + '">' + value.lshort + '</option>';
			}
		});
	}
			
	output += '</select>';
			
	$('#select-medialist-language .input-row').html(output);
	
	changeMedialistSelect();
}

function setAsianChars() {
	$('#asian-chars .asian-input').change(function() {
		setLanguageInCoockie(setlanguageLink);
	});
}

function setImperialUnits() {
	$('#imperial-units .imperial-input').change(function() {
		setLanguageInCoockie(setlanguageLink);

		getDialogImperialSwitch('!',getTranslation('changeImperial'));
	});
}

function getMediumSelect(mediumLink, search) {
	$.ajax({
		url: mediumLink,
		type: 'POST',
		data: {getMedium: true, lang: getMediaListLanguage(), searchp: search},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildMediumSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildMediumSelect(data) {
	var output = '<option value=""></option>';
	var medium = '';
		
	if(data != 'no data' && data != null && data.length > 0) {
		$.each(data, function(key,value) {
			if(value.med_Bez != '' && value.med_Bez != null) {				
				if(loadDataObj && value.med_Nr == loadDataObj['medium'] && loadDataObj['medium'] != '') {
					output += '<option data-mgr="' + value.mgr_Nr + '" selected="selected" value="' + value.med_Nr + '" data-kom1="' + value.mko_Kom1 + '" data-kom2="' + value.mko_Kom2 + '" data-formel="' + value.med_Formel + '">' + value.med_Bez + '</option>';
				} else {
					output += '<option data-mgr="' + value.mgr_Nr + '" value="' + value.med_Nr + '" data-kom1="' + value.mko_Kom1 + '" data-kom2="' + value.mko_Kom2 + '" data-formel="' + value.med_Formel + '">' + value.med_Bez + '</option>';
				}
			
			}
		});
	}
	
	$('#dichtung_medium .input-row select').empty().append(output);
	
	$('#dichtung_medium .input-row select').addClass('chosen-select');
	
	/*
	if($('#dichtung_medium .input-row .chosen-container').length > 0) {
		$('#dichtung_medium .input-row select').trigger("chosen:updated");
	} else {
		$('#dichtung_medium .input-row select').chosen({search_contains: true});
	}*/

	var query = {};
	var $elementS2 = $('#dichtung_medium .input-row select');

	if($('#dichtung_medium .input-row select').length > 0) {
		
		function markMatch (text, term) {
			// Find where the match is
			var match = text.toUpperCase().indexOf(term.toUpperCase());
		  
			var $result = $('<span></span>');
		  
			// If there is no match, move on
			if (match < 0) {
			  return $result.text(text);
			}
		  
			// Put in whatever text is before the match
			$result.text(text.substring(0, match));
		  
			// Mark the match
			var $match = $('<span class="select2-rendered__match"></span>');
			$match.text(text.substring(match, match + term.length));
		  
			// Append the matching text
			$result.append($match);
		  
			// Put in whatever is after the match
			$result.append(text.substring(match + term.length));
		  
			return $result;
		  }
		  
		  $elementS2.select2({
			templateResult: function (item) {
			  // No need to template the searching text
			  if (item.loading) {
				return item.text;
			  }
		  
			  var term = query.term || '';
			  var $result = markMatch(item.text, term);
		  
			  return $result;
			},
			language: {
			  searching: function (params) {
				// Intercept the query as it is happening
				query = params;
		  
				// Change this to be appropriate for your application
				return 'Searching…';
			  }
			}
		});

		$elementS2.on("select2:open", function () {
			// Target the search input field in Select2 and focus on it
			document.querySelector(".select2-search__field").focus();
		});

		/*
		$('#dichtung_medium .input-row select').select2({
			matcher: function (params, data) {
				if ($.trim(params.term) === '') {
					return data;
				}
	
				keywords=(params.term).split(" ");
	
				for (var i = 0; i < keywords.length; i++) {
					if (((data.text).toUpperCase()).indexOf((keywords[i]).toUpperCase()) == -1) 
					return null;
				}
				return data;
			}
		});

		$("#dichtung_medium .input-row select").on("select2:open", function () {
			// Target the search input field in Select2 and focus on it
			document.querySelector(".select2-search__field").focus();
		});*/
	} 
	
	fillLabelAfterSelectQualitaet();
	setMediumDescription();
	getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'start');
	
	getAndbuildDruckstufeSelect(druckstufeLink);
}

function getAndBuildQualitaetenSelect(qualitaetenLink, taluft, erweitert, lastId) {	

	if($('#dichtung_medium .input-row select option:selected').val() != '') {
		
		var mid = $('#dichtung_medium .input-row select option:selected').val();
		var tluft = $('#dichtung_taluft_checkbox').prop('checked');
		var disableQualitaet = taluft;
		var disableQualitaetErw = erweitert;
		var ea = $('#dichtung_einsatzbereich_checkbox').prop('checked');		
		var grades = $('#all-grades').prop('checked');
								
		$.ajax({
			url: qualitaetenLink,
			type: 'POST',
			data: {getQualitaeten: true, lang: getMediaListLanguage(), langgrp: getMediaListGroup(), medid: mid, taluft: tluft, tempmin: parseInt($('#dichtung_temperatur_von_input').val()), tempmax: parseInt($('#dichtung_temperatur_bis_input').val()), ea:ea, grades: grades},
		}).done(function(data_load) {
			var data = JSON.parse(data_load);
			buildQualitaetenSelect(data,disableQualitaet,disableQualitaetErw,lastId);
		}).fail(function() {
			console.log('Fehler');
			return false;
		});
	} else {
		selectFirstQualitaetOption();
		$('#dichtung_qualitaeten button').removeClass('inactive');
		$('#dichtung_qualitaeten select option').css('display','none');
		$('#dichtung_qualitaet_info .addValue').html("");
		$('.dichtung-links').remove();	
	}
}

function buildQualitaetenSelect(data,disableQualitaet,disableQualitaetErw,lastId) {
		
	var optLang = getTranslation('Keine');
	var error = false;
		
	if(data) {
		if(data.length > 0) {
			var output = '<option value="">' + optLang + '</option>';		
		} else {
			var output = '<option value="error">' + optLang + '</option>';
			error = true;
		}
	} else {
		error = true;
	}
	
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

	if(disableQualitaet == false && disableQualitaetErw == false) {
		disableQualitaetOptions();
	}	
	
	$('#dichtung_qualitaeten select').empty().append(output);
	
	setQualitaetenDescription();
	setDichtungLink();
		
	if(error == true) {
		getAndBuildDichtungAdresse(dichtungAdresseLink);		
		$('#dichtung_qualitaeten button').removeClass('inactive');
		$('#dichtung_qualitaeten select').removeClass('no-options');
	} else if(lastId != 'start' && lastId != false && lastId != '') {
		if($('#dichtung_qualitaeten select').find('option[value=' + lastId  + ']').length > 0) {
			selectLastQualitaetOption(lastId);
			getAndBuildQualitaetenChart(qualitaetenChartLink);
		} else {
			if(lastId != 'change') {
				if(lastId == 'second') {
					selectSecondQualitaetOption();
				} else {
					selectFirstQualitaetOption();
				}				
			} else {				
				selectSecondQualitaetOption();
			}	
		}			
	} else if(lastId == 'start') {
		if(loadDataObj['qualitaeten'] != '') {
			$('#dichtung_qualitaeten select').val(loadDataObj['qualitaeten']).trigger('change');
			$('#dichtung_qualitaeten button').removeClass('inactive');
			$('#dichtung_qualitaeten select').removeClass('no-options');
			//loadDataObj['qualitaeten'] = '';
		}		
	} else {		
		selectFirstQualitaetOption();
	}
	
}

function setMediumDescription() {
	var formel = $('#dichtung_medium select').find('option:selected').attr('data-formel');	
	if(!formel || formel == null || formel == 'null' || formel == '') {
		formel = '';
	}
	
	var kom1 = $('#dichtung_medium select').find('option:selected').attr('data-kom1');	
	if(!kom1 || kom1 == null || kom1 == 'null' || kom1 == '') {
		kom1 = '';
	}	
	
	var kom2 = $('#dichtung_medium select').find('option:selected').attr('data-kom2');
	if(!kom2 || kom2 == null || kom2 == 'null' || kom2 == '') {
		kom2 = '';
	}		
					
	$('#dichtung_medium .addValue').html(formel);
	$('#dichtung_medium .definition').html(kom1 + ' ' + kom2);
}

function setQualitaetenDescription() {
	var bezeichnung1 = $('#dichtung_qualitaeten select').find('option:selected').attr('data-beschr1');
	var bezeichnung2 = $('#dichtung_qualitaeten select').find('option:selected').attr('data-beschr2');
	var bezeichnung3 = $('#dichtung_qualitaeten select').find('option:selected').attr('data-beschr3');
	
	if(!bezeichnung1 || bezeichnung1 == null || bezeichnung1 == 'null' || bezeichnung1 == '') {
		bezeichnung1 = '';
	} else {
		bezeichnung1 = bezeichnung1 + '<br />';
	}
	
	if(!bezeichnung2 || bezeichnung2 == null || bezeichnung2 == 'null' || bezeichnung2 == '') {
		bezeichnung2 = '';
	} else {
		bezeichnung2 = bezeichnung2 + '<br />';
	}
	
	if(!bezeichnung3 || bezeichnung3 == null || bezeichnung3 == 'null' || bezeichnung3 == '') {
		bezeichnung3 = '';
	}
	
	$('#dichtung_qualitaet_info .addValue').html(bezeichnung1 + bezeichnung2 + bezeichnung3);
}

function setDichtungLink() {
	$('.dichtung-links').remove();
	
	var link = $('#dichtung_qualitaeten select').find('option:selected').attr('data-link');
	var linkEn = $('#dichtung_qualitaeten select').find('option:selected').attr('data-link-en');
	
	if(link && link != '' && link != 'null') {
		//$('#dichtung_links').append('<a href="https://www.frenzelit.com' + link + '" class="dichtung-links" target="_blank">Produktinfo online</a>');
	}
	
	if(linkEn && linkEn != '' && linkEn != 'null') {
		$('#dichtung_links').append('<a href="https://www.frenzelit.com' + linkEn + '" class="dichtung-links" target="_blank">Product info online</a>');
	}
}

function setDichtungsdicke() {
	
	if(isImperial == 'false') {
		var stdDicken = [0.30,0.50,0.75,1.00,1.50,2.00,3.00,4.00];	
	} else {
		var stdDicken = [0.012,0.02,0.03125,0.04,0.0625,0.08,0.125,0.16];	
		var stdDickenLabel = ['0.012"','0.02"','1/32"','0.04"','1/16"','0.08"','1/8"','0.16"'];
	}
	
	var dicken = $('#dichtung_qualitaeten select').find('option:selected').attr('data-dicken');
	var dickenVal =  $('#auslegung_df_dichtungsdicke').find('option:selected').val();
	var dickenlabel = $('#dichtung_qualitaeten select').find('option:selected').attr('data-dicken-label');
	var output = '';

	if(dicken != 'no data' && dicken != null && dicken.length > 0) {
		var dd = dicken.split(';');
		var ddlabel = dickenlabel.split(';');

		$.each(dd, function(key, value) {

			if(isImperial == 'false') {
				var outputVal = parseFloatOut(value,2);
			} else {
				var outputVal = ddlabel[key];
			}		

			var newSelect = '';
			
			if(isImperial == 'false') {
				if(parseFloatIn(value,2) == parseFloatIn(dickenVal,2)) {
					newSelect = 'selected';
				}
			} else {
				if(dickenVal == ddlabel[key]) {
					newSelect = 'selected';
				} 
			}

			if(loadDataObj && loadDataObj['dichtungsdicke'] && parseFloatOut(loadDataObj['dichtungsdicke'],2) == parseFloatOut(value,2)) {
				output += '<option selected="selected" value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
			} else {
				if((isImperial == 'false' && parseFloatIn(value,2) != 2.00) || (isImperial == 'true' && parseFloatIn(value,2) != 0.08)) {
					output += '<option ' + newSelect + ' value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				} else if(((isImperial == 'false' && parseFloatIn(value) == 2.00) || (isImperial == 'true' && parseFloatIn(value,2) == 0.08)) && !loadDataObj) {
					output += '<option ' + newSelect + ' value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				} else {
					output += '<option ' + newSelect + ' value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				}											
			}		
		});
	} else {
		$.each(stdDicken, function(key, value) {

			if(isImperial == 'false') {
				var outputVal = parseFloatOut(value,2);
			} else {
				var outputVal = stdDickenLabel[key];
			}		
			
			if(loadDataObj && loadDataObj['dichtungsdicke'] && parseFloatOut(loadDataObj['dichtungsdicke'],2) == parseFloatOut(value,2)) {
				output += '<option selected="selected" value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
			} else {
				if((isImperial == 'false' && parseFloatIn(value,2) != 2.00) || (isImperial == 'true' && parseFloatIn(value,2) != 0.08)) {
					output += '<option value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				} else if(((isImperial == 'false' && parseFloatIn(value,2) == 2.00) || (isImperial == 'true' && parseFloatIn(value,2) == 0.08)) && !loadDataObj) {
					output += '<option selected value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				} else {
					output += '<option value="' + parseFloatOut(value) + '">' + outputVal + '</option>';
				}											
			}
		});
	}

	$('#auslegung_df_dichtungsdicke').empty().append(output);
}

function changeMediumSelect() {
	$('#dichtung_medium select').change(function() {		
		if($('#dichtung_medium select').find('option:selected').attr('data-mgr') == "1" && isImperial == "true") {
			if(parseFloat($('#dichtung_temperatur_von_input').val()) < 32) {
				$('#dichtung_temperatur_von_input').val(32);
			}
			if(parseFloat($('#dichtung_temperatur_bis_input').val()) < 32) {
				$('#dichtung_temperatur_bis_input').val(32);
			}
		}

		if($(this).val() != null && $(this).val() != "") {
			selectFirstDichtungNachOption();
			$('#auslegung_df_dichtung_nach select').prop('disabled',true);
			$('#auslegung_df_dichtung_nach select').addClass('disabled');	

		} else {
			$('#auslegung_df_dichtung_nach select').prop('disabled',false);
			$('#auslegung_df_dichtung_nach select').removeClass('disabled');
			$('#auslegung_moeglicher_pressungsbereich .addValue').text("");
			$('#auslegung_moeglicher_pressungsbereich input').val("");
			$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-min','');
			$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-max','');
		}
		
		setMediumDescription();
		getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'change');
		
		getAndbuildDruckstufeSelect(druckstufeLink);

	});
}

function changeFlanschNachSelect() {
	$('#auslegung_df_flansch_nach select').change(function() {
		$('#error-pdf-text').text('');
		activeCalcButton();
		if($(this).find('option:selected').val() == 72) {	
			$('#auslegung_schrauben_laenge').css('display','none');	
			resetUngenormt();
			changeToUngenormtChangeLayout();
		} else {			
			$('#auslegung_verpresste_dichtungsbreite').removeClass('inactive');
			changeFromUngenormtChangeLayout();
			getAndbuildDruckstufeSelect(druckstufeLink);
		}
		if($(this).find('option:selected').attr('data-name') == 'Class') {
			$('#auslegung_schrauben_art select').val(3);
		} else {
			$('#auslegung_schrauben_art select').val(1);
		}
	});
}

function getAndBuildDuchmesserAll(durchmesserAllLink, format) {
	$.ajax({
		url: durchmesserAllLink,
		type: 'POST',
		data: {getDurchmesserAll: true, format: format},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildDurchmesserAll(data, format);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildDurchmesserAll(data, format) {
	var output = '';
	
	$.each(data, function(key, value) {
		if(format == 'm') {
			if(loadDataObj && loadDataObj['groesse_2'] != '' && loadDataObj['groesse_2'] == 'M' + value.abmessung) {
				output += '<option selected="selected" value="M' + value.abmessung + '">M' + value.abmessung + '</option>)';
			} else {
				output += '<option value="M' + value.abmessung + '">M' + value.abmessung + '</option>)';
			}			
		} else {
			if(loadDataObj && loadDataObj['groesse_2'] != '' && loadDataObj['groesse_2'] == value.abmessung) {
				output += '<option selected="selected" value="' + value.abmessung + '">' + value.abmessung + '</option>)';
			} else {
				output += '<option value="' + value.abmessung + '">' + value.abmessung + '</option>)';
			}			
		}
	});
	
	$('#auslegung-schrauben-select').empty().append(output);
}


function changeToUngenormtChangeLayout() {
	$('#auslegung_flaeche_berechnen').removeClass('inactive');
	$('.disable-ungenormt').addClass('inactive');
	$('.enable-ungenormt').removeClass('inactive');	
	$('#auslegung_schrauben_anzahl').prop('readonly', false);
	$('#auslegung_schrauben_anzahl').removeClass('readonly');
	$('#auslegung_schrauben_anzahl').val("");
	//$('#auslegung_df_verpresste_flaeche').prop('readonly', false);
	//$('#auslegung_df_verpresste_flaeche').removeClass('readonly');
	$('#auslegung_df_abmessungen').addClass('inactive');
	
	$('#auslegung_df_verpresste_flaeche').addClass('normal-bg');
	
	//$('#auslegung_verpresste_dichtungsbreite input.check-input').prop('readonly', false);
	//$('#auslegung_verpresste_dichtungsbreite input.check-input').removeClass('readonly');
	//$('#auslegung_verpresste_dichtungsbreite input.check-input').addClass('normal-bg');
	
	$('#auslegung_breiten_dicken_verhaeltnis').addClass('inactive');

	getAndBuildCalulateArea();
	
	getAndBuildDuchmesserAll(durchmesserAllLink,'m');
}

function changeFromUngenormtChangeLayout() {
	$('#auslegung_flaeche_berechnen').addClass('inactive');
	$('.disable-ungenormt').removeClass('inactive');
	$('.enable-ungenormt').addClass('inactive');	
	$('#auslegung_schrauben_anzahl').prop('readonly', true);
	$('#auslegung_schrauben_anzahl').addClass('readonly');
	$('#auslegung_schrauben_anzahl').val("");
	$('#auslegung_df_verpresste_flaeche').prop('readonly', true);
	$('#auslegung_df_verpresste_flaeche').addClass('readonly');
	$('#auslegung_df_abmessungen').removeClass('inactive');
	
	$('#auslegung_df_verpresste_flaeche').removeClass('normal-bg');
	
	$('#auslegung_verpresste_dichtungsbreite input.check-input').prop('readonly', true);
	$('#auslegung_verpresste_dichtungsbreite input.check-input').addClass('readonly');
	$('#auslegung_verpresste_dichtungsbreite input.check-input').removeClass('normal-bg');
	
	$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');

	$('#auslegung_moeglicher_pressungsbereich').css('display','block');
	
	closeCalculateArea();
}

function changeQualitaetenSelect() {
	
	var chartobj = '';

	$('#dichtung_qualitaeten select').change(function() {	
		
		if($(this).val() != 'error') {
			setQualitaetenDescription();
			setDichtungLink();
			setDichtungsdicke();

			fillLabelAfterSelectQualitaet();
			
			calcPressungsbereich();
			
			if($(this).val() != '') {
				chartobj = getAndBuildQualitaetenChart(qualitaetenChartLink);			
				
				getAndBuildDichtungNachSelect();	
				$('#auslegung_df_dichtung_nach select').prop('disabled',true);
				$('#auslegung_df_dichtung_nach select').addClass('disabled');
			
			} else {
				
				$('#auslegung_df_dichtung_nach select').prop('disabled',false);
				$('#auslegung_df_dichtung_nach select').removeClass('disabled');
				
				removeChart();		
			}
		}
	});
}

function changeCountriesSelect() {	

	var langOptionOld = $('#select-country select').find('option:selected').attr('data-medien');
	var langOptionNew = '';
	
	$('#select-country select').change(function(event) {
		
		var select = $(this);
		
		var langOption = $(select).find('option:selected').attr('data-medien');
	
		var isLangInOption = false;
		
		if($('#select-medialist-language option') != null && $('#select-medialist-language option').length > 0) {
			$.each($('#select-medialist-language option'),function(key,value) {
				if($(this).val() == langOption) {
					isLangInOption = true;
					$('#select-medialist-language option[value=' + langOption + ']').prop('selected', true);				
					langOptionNew = langOption;				
				}
				if(isLangInOption == false) {
					$('#select-medialist-language option[value=en]').prop('selected', true);
					langOptionNew = 'en';
				}			
			});	
		}
		
		
		langOptionOld = langOptionNew;
		
		resetOnSwitch();
		
		setLanguageInCoockie(setlanguageLink);		
		
		setFields();
	});
}

function changeMedialistSelect() {
	
	var langOptionOld = $('#select-medialist-language select').find('option:selected').val();
	
	$('#select-medialist-language select').change(function(event) {
		var select = $(this);
		var langOption = $(select).find('option:selected').val();
		
		langOptionOld = langOption;
		
		resetOnSwitch();
		
		setLanguageInCoockie(setlanguageLink);		
		
		setFields();
	});
}

function clearLoadDataObject() {
	loadDataObj = null;
}

function setFields() {	
	getMediumSelect(mediumLink,''); // getMediumSelect() --> buildMediumSelect() --> setMediumDescription(); // changeMediumSelect();		
	getAndBuildDichtungNachSelect();	
	getAndBuildSchraubenArtSelect(schraubenartLink);
	getAndBuildWerkstoffSelect(werkstoffLink);
	getAndBuildBerechnungNach(berechnungNachLink);
	createOvaleVerschluesse();

	setTimeout(clearLoadDataObject, 3000);
}

function showFieldsByChange() {
	$('#dichtung_medium_search_checkbox').change(function(e) {
		if($(this).prop('checked') == true) {
			$('#dichtung_medium_search .input').addClass('active');
		} else {
			$('#dichtung_medium_search .input').removeClass('active');
		}
	});
}

function getFlaecheBerechnenByChange() {
	if($('#auslegung_df_flansch_nach select option:selected').attr('data-name') != "ungenormt") {
		changeFromUngenormtChangeLayout();
	}
	
	$('#auslegung_df_verpresste_flaeche_checkbox').change(function() {
		if($($(this)).prop('checked')) {
			getAndBuildCalulateArea();
		} else {
			closeCalculateArea();
		}			
	});
}

function getMediumBySearch() {
	$('#dichtung_medium_search_input_button button').click(function() {
		getMediumSelect(mediumLink, $('#dichtung_medium_search_input_button input').val());
	});
	
	$('#dichtung_medium_search_checkbox').click(function() {
		if($($(this)).prop('checked') == false) {
			getMediumSelect(mediumLink, '');
		}		
	});
}

function disableQualitaetOptions() {	
	if($('#dichtung_qualitaeten select').hasClass('no-options') == false) {
		$('#dichtung_qualitaeten select').addClass('no-options');	
	}
	if($('#dichtung_qualitaeten button').hasClass('inactive') == false) {
		$('#dichtung_qualitaeten button').addClass('inactive');	
	}
}

function enableQualitaetOptionsByClick() {
	$('#dichtung_qualitaeten button').click(function() {
		if($(this).hasClass('inactive') == true) {
			if((parseInt($('#dichtung_temperatur_von_input').val()) < parseInt($('#dichtung_temperatur_bis_input').val())) || (parseInt($('#dichtung_temperatur_von_input').val()) == 0 && parseInt($('#dichtung_temperatur_bis_input').val()) == 0)) {			
				$('#dichtung_qualitaeten button').removeClass('inactive');
				$('#dichtung_qualitaeten select').removeClass('no-options');
			} else {
				getDialog("!",getTranslation('Temp'));				
			}
			if($('#dichtung_qualitaeten select').val() == 'error') {
				getAndBuildDichtungAdresse(dichtungAdresseLink);			
			}
		}
	});
}

function selectFirstQualitaetOption() {	
	$('#dichtung_qualitaeten select').val($('#dichtung_qualitaeten select option:first-child').val());
	removeChart();
	
	fillLabelAfterSelectQualitaet();
}

function selectSecondQualitaetOption() {
	$('#dichtung_qualitaeten select').val($('#dichtung_qualitaeten select option').eq(1).val());
	$('#dichtung_qualitaeten select').trigger('change');
	$('#dichtung_qualitaeten button').removeClass('inactive');
	$('#dichtung_qualitaeten select').removeClass('no-options');
}

function selectLastQualitaetOption(lastId) {
	$('#dichtung_qualitaeten select').val(lastId);
	setQualitaetenDescription();
	setDichtungLink();
	
	fillLabelAfterSelectQualitaet();
}

function taLuftChange() {
	$('#dichtung_taluft_checkbox').change(function() {		
		var lastId = $('#dichtung_qualitaeten select').val();
		
		getAndBuildQualitaetenSelect(qualitaetenLink, true, false, lastId);	
	});
}

function gradeChange() {
	$('#all-grades').change(function() {		
		var lastId = $('#dichtung_qualitaeten select').val();
		
		getAndBuildQualitaetenSelect(qualitaetenLink, false, false, lastId);	
	});
}

function erweiterterEinsatzbereichChange() {
	$('#dichtung_einsatzbereich_checkbox').change(function() {
		var lastId = $('#dichtung_qualitaeten select').val();
		
		getAndBuildQualitaetenSelect(qualitaetenLink, false, true, lastId);	
	});
}

function dichtungsGeometrieChange() {
	$('.nav-calc-area').change(function(e) {

		$('#error-pdf-text').text('');

		if($('#auslegung_df_flansch_nach select option:selected').val() == 72 && $('#calculate_arae_nav .nav-calc-area:checked').val() == 4) {
			$('#auslegung_verpresste_dichtungsbreite').addClass('inactive');
		} else {
			$('#auslegung_verpresste_dichtungsbreite').removeClass('inactive');
		}

		resetUngenormt();

		switch(parseInt($(this).val())) {
			case 1:
				$('.area_content').removeClass('inactive');				
				$('#calculate_area_content-p2').addClass('inactive');
				$('#calculate_area_content-p3').addClass('inactive');
				$('#calculate_area_content-p4').addClass('inactive');
				$('#calculate_area_content-p5').addClass('inactive');
				$('#calculate_area_content-p6').addClass('inactive');
				$('#ungenormt-flaeche-berechnen').removeClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').removeClass('inactive');
				break;
			case 2:
				$('.area_content').removeClass('inactive');
				$('#calculate_area_content-p1').addClass('inactive');
				$('#calculate_area_content-p3').addClass('inactive');
				$('#calculate_area_content-p4').addClass('inactive');
				$('#calculate_area_content-p5').addClass('inactive');
				$('#calculate_area_content-p6').addClass('inactive');
				$('#ungenormt-flaeche-berechnen').removeClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').removeClass('inactive');
				break;
			case 3:
				$('.area_content').removeClass('inactive');
				$('#calculate_area_content-p1').addClass('inactive');
				$('#calculate_area_content-p2').addClass('inactive');
				$('#calculate_area_content-p4').addClass('inactive');
				$('#calculate_area_content-p5').addClass('inactive');
				$('#calculate_area_content-p6').addClass('inactive');
				$('#ungenormt-flaeche-berechnen').removeClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').removeClass('inactive');
				break;				
			case 4:
				$('.area_content').removeClass('inactive');
				$('#calculate_area_content-p1').addClass('inactive');
				$('#calculate_area_content-p2').addClass('inactive');
				$('#calculate_area_content-p3').addClass('inactive');
				$('#calculate_area_content-p5').addClass('inactive');
				$('#calculate_area_content-p6').addClass('inactive');
				$('#ungenormt-flaeche-berechnen').addClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').addClass('inactive');
				break;
			case 5:
				$('.area_content').removeClass('inactive');			
				$('#calculate_area_content-p1').addClass('inactive');	
				$('#calculate_area_content-p2').addClass('inactive');
				$('#calculate_area_content-p3').addClass('inactive');
				$('#calculate_area_content-p4').addClass('inactive');	
				$('#calculate_area_content-p6').addClass('inactive');			
				$('#ungenormt-flaeche-berechnen').removeClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').removeClass('inactive');
				break;
			case 6:
				$('.area_content').removeClass('inactive');			
				$('#calculate_area_content-p1').addClass('inactive');	
				$('#calculate_area_content-p2').addClass('inactive');
				$('#calculate_area_content-p3').addClass('inactive');
				$('#calculate_area_content-p4').addClass('inactive');	
				$('#calculate_area_content-p5').addClass('inactive');			
				$('#ungenormt-flaeche-berechnen').removeClass('inactive');
				$('#auslegung_calculate_area_berechnete_flaeche').removeClass('inactive');
					break;
		}
	});
}

function checKeysForInput(e) {	
	if ($.inArray(e.keyCode, [46, 8, 9, 27, 13, 110, 190]) !== -1 ||
        // Allow: Ctrl/cmd+A
		(e.keyCode == 65 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: Ctrl/cmd+C
        (e.keyCode == 67 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: Ctrl/cmd+X
        (e.keyCode == 88 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: home, end, left, right
        (e.keyCode >= 35 && e.keyCode <= 39) || 
		// Allow: -
		(e.keyCode == 189)
		) {
			// let it happen, don't do anything
			return true;
	}
		
    // Ensure that it is a number and stop the keypress
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
		return false;
    }	
}

function checKeysForInputMinus(e) {
	if ($.inArray(e.keyCode, [46, 8, 9, 27, 13, 110, 173, 190]) !== -1 ||
        // Allow: Ctrl/cmd+A
		(e.keyCode == 65 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: Ctrl/cmd+C
        (e.keyCode == 67 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: Ctrl/cmd+X
        (e.keyCode == 88 && (e.ctrlKey === true || e.metaKey === true)) ||
        // Allow: home, end, left, right
        (e.keyCode >= 35 && e.keyCode <= 39) || 
		// Allow: -
		(e.keyCode == 189) || (e.keyCode == 109)
		) {
			// let it happen, don't do anything
			return true;
	}
		
    // Ensure that it is a number and stop the keypress
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
		return false;
    }	
}

function customTemperaturInputChange() {
	$('#dichtung_temperatur_von_input').keyup(function(e) {
		
		activeCalcButton();
		
		if (tempMinValue != parseFloatIn($('#dichtung_temperatur_von_input').val()) &&  parseFloatIn($('#dichtung_temperatur_von_input').val()) <  parseFloatIn($('#dichtung_temperatur_bis_input').val())) {
			
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			
			tempMinValue =  parseFloatIn($('#dichtung_temperatur_von_input').val());
		}
		if(parseFloatIn($('#dichtung_temperatur_von_input').val()) == 0 && parseFloatIn($('#dichtung_temperatur_bis_input').val()) == 0) {
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			tempMinValue =  parseFloatIn($('#dichtung_temperatur_von_input').val());
		}

	});

	$('#dichtung_temperatur_bis_input').keyup(function(e) {
		
		activeCalcButton();
		
		if (tempMaxValue !=  parseFloatIn($('#dichtung_temperatur_bis_input').val()) &&  parseFloatIn($('#dichtung_temperatur_von_input').val()) <  parseFloatIn($('#dichtung_temperatur_bis_input').val())) {
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			
			tempMaxValue =  parseFloatIn($('#dichtung_temperatur_bis_input').val());
		}
		if(parseFloatIn($('#dichtung_temperatur_von_input').val()) == 0 && parseFloatIn($('#dichtung_temperatur_bis_input').val()) == 0) {
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			tempMaxValue =  parseFloatIn($('#dichtung_temperatur_bis_input').val());
		}

	});
}

function customBetriebsdruckInputChange() {
	$('#dichtung_betriebsdruck_input').keyup(function(e) {
		
		activeCalcButton();
		
		if (betriebsdruckValue !=  parseFloatIn($('#dichtung_betriebsdruck_input').val()) &&  parseFloatIn($('#dichtung_temperatur_von_input').val()) <  parseFloatIn($('#dichtung_temperatur_bis_input').val())) {
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			betriebsdruckValue =  parseFloatIn($('#dichtung_betriebsdruck_input').val());
		} else {
			getAndBuildQualitaetenSelect(qualitaetenLink, false, false, 'second');
			betriebsdruckValue =  parseFloatIn($('#dichtung_betriebsdruck_input').val());	
		}

		$('#auslegung_auslegung_flaechenpr_betriebsdruck').val( parseFloatOut($('#dichtung_betriebsdruck_input').val()));
		if($('#dichtung_medium select').val() != '') {
			getAndbuildDruckstufeSelect(druckstufeLink);
		}		
	});
}

function customCheckInputChange() {
	return true;
	
	$('.check-input').keydown(function(e) {		
		if(checKeysForInput(e) === false) {
			return false;
		}
	});
	$('.check-input-minus').keydown(function(e) {		
		if(checKeysForInputMinus(e) === false) {
			return false;
		}
	});
}

function customInputOn() {
	$('.input-button-on').keydown(function(e) {		
		activeCalcButton();
	});
}

function getAndBuildDichtungAdresse(dichtungAdresseLink) {
	
	$.ajax({
		url: dichtungAdresseLink,
		type: 'POST',
		data: {getDichtungAdresse: true, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildDichtungAdresse(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});	
}

function buildDichtungAdresse(data) {
	var tel = '';
	var fax = '';
	var txt1 = '';
	var txt2 = '';
	var comp = '';
	var abt = '';
	var output = '';
	
	if(data != 'no data') {
		$.each(data, function(i,e) {			
			if(i == 5 && e != null) {
				tel = e; // Label Telefon
			}
			
			if(i == 6 && e != null) {
				fax = e; // Label Telefax
			}
			
			if(i == 44 && e != null) {
				txt1 = e;
			}
			
			if(i == 45 && e != null) {
				txt2 = e;
			}
			
			if(i == 48 && e != null) {
				comp = e;
			}
			
			if(i == 49 && e != null) {
				abt = e;
			}
		});
	}	
	
	output += '<div id="temp-druck-error">';
	output += txt1 + '<br/>';
	output += txt2 + '<br /><br />';
	output += comp + '<br />';
	output += abt + '<br />';
	output += "</div>";
	
	
	$('#dichtung_chart_canvas').remove();
	$('#dichtung_chart').html("");
	$('#dichtung_chart').append(output);

}

function fillLabelAfterSelectQualitaet() {
	if($('#dichtung_qualitaeten select option:selected').text() != '') {
		$('#auslegung_gewaehlte_qualitaet .addValue').html($('#dichtung_qualitaeten select option:selected').text());
	} else {
		$('#auslegung_gewaehlte_qualitaet .addValue').html(getTranslation('Keine'));
	}	
}

function getAndBuildQualitaetenChart(qualitaetenChartLink) {
	
	var qid = $('#dichtung_qualitaeten select').val();
	var ea = $('#dichtung_einsatzbereich_checkbox').prop('checked');
	var mid = $('#dichtung_medium select').val();
	
	$.ajax({
		url: qualitaetenChartLink,
		type: 'POST',
		data: {getQualitaetenChart: true, mid:mid, qid:qid, ea:ea},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildQualitaetenChart(data);		
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildQualitaetenChart(chartData) {	
	
	var min = null;
	var max = null;
	var koordinaten = [];
	var mg99 = [];
	var maxy = 0;
	var is99 = false;

	if(chartData != 'no data' && chartData != null && Object.keys(chartData).length > 0) {
		
		$.each(chartData, function(index,element) {

			if(index == 'begrenzer') {
				min = element[0].min;
				max = element[0].max;
			}
			if(index == 'koordinaten') {

				var minusValue = 0;

				$.each(element, function(i,e) {

					if(e.x < minusValue) {
						minusValue = e.x;
					}

					koordinaten.push({
						x: e.x, 
						y: e.y
					});
					
					if(maxy <= parseFloat(e.y)) {
						maxy = parseFloat(e.y);
					}
				});		
				
				if(minusValue < 0) {
					koordinaten.push({
						x: minusValue, 
						y: 0
					});
				}
			}	

			if(index == 'mg99') {
				$.each(element, function(i,e) {				
					mg99.push({
						x: e.x, 
						y: e.y
					});
				});

				is99 = true;
			}
		});
	}
	
	removeChart();

	Chart.defaults.animationSteps = 50;
	Chart.defaults.tooltipYPadding = 16;
	Chart.defaults.tooltipCornerRadius = 0;
	Chart.defaults.tooltipTitleFontStyle = "normal";
	Chart.defaults.tooltipFillColor = "rgba(0,160,0,0.8)";
	Chart.defaults.animationEasing = "easeOutBounce";
	Chart.defaults.responsive = true;
	Chart.defaults.saveArraycaleLineColor = "black";
	Chart.defaults.scaleFontSize = 16;
	Chart.defaults.plugins.legend = false;
	
	var canvas = document.getElementById('dichtung_chart_canvas');	
	
	var custom = {};
	
	//if(parseInt($('#dichtung_temperatur_von_input').val()) != '' && parseInt($('#dichtung_temperatur_bis_input').val()) != '' && parseInt($('#dichtung_betriebsdruck_input').val()) != '') {
		custom = {
			pointColor: "rgba(220,180,0,1)",
			backgroundColor: "rgba(185,207,61,1)",
			pointBackgroundColor: "#998242",
			data: [
				{
					x: parseInt($('#dichtung_temperatur_von_input').val()),
					y: parseInt($('#dichtung_betriebsdruck_input').val())
				},
				{
					x: parseInt($('#dichtung_temperatur_bis_input').val()),
					y: parseInt($('#dichtung_betriebsdruck_input').val())
				}
			],
			fill: 'start'
		};
	//}

	if(mg99.length > 0) {
		var lineChartData = {
			datasets: [{
				pointColor: "rgba(220,180,0,1)",
				pointBackgroundColor: "transparent",
				pointBorderColor: "transparent",
				borderColor: "rgba(47,46,42,1)",
				backgroundColor: "rgba(217,217,217,1)",
				data: mg99,
				},custom,{
				pointColor: "rgba(220,180,0,1)",
				backgroundColor: "rgba(217,217,217,1)",				
				pointBackgroundColor: "rgba(47,46,42,1)",
				data: koordinaten,
				fill: 'shape'
				}
			]
		}
	} else {
		var lineChartData = {
			datasets: [custom ,{
				pointColor: "rgba(220,180,0,1)",
				backgroundColor: "rgba(217,217,217,1)",
				pointBackgroundColor: "rgba(47,46,42,1)",
				data: koordinaten,
				fill: 'shape'
				}
			]
		}
	}
	


	if(maxy >= 10) {
		maxy = Math.round(maxy/10)*10;	
	}

	if(chartData.imperialY > 0) {
		maxy = parseFloat(chartData.imperialY);
	}

	if(chartData.imperialY > 0) {
		maxx = parseFloat(chartData.imperialX);	
	}

	

	var temperatureLabel = getTranslation('temperatureLabel') + ' (' + getUnit('temp') + ')';
	var pressureLabel = getTranslation('pressureLabel') + ' (' + getUnit('druck') + ')';
	
	if(isImperial == 'false' || (isImperial == 'true' && is99 == false)) {
		var lineChart = new Chart(canvas , {
			type: "line",			
			data:  lineChartData,
			pointDotRadius: 10,
			scaleShowVerticalLines: false,
			scaleGridLineColor: "black",
			options: {
				elements: {
					line: {
						tension: 0
					},
					point: {
						radius: 0
					}
				},
				scales: {	
					x: {
						title: {
							display: true,
							text: temperatureLabel
						},
						display: true,
						type: 'linear',
						position: 'bottom',		
						grid: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1
						},					
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxx
						}
					},
					y: {
						title: {
							display: true,
							text: pressureLabel
						},
						display: true,
						grid: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1,					
						},						
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxy
						}
					}
					/*			
					xAxes: [{
						display: true,
						type: 'linear',
						position: 'bottom',			
						gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1
						},
						scaleLabel: {
							display: true,
							labelString: temperatureLabel
						},
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxx
						}
					}],
					yAxes: [{
						display: true,
							gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1,					
						},
						scaleLabel: {
							display: true,
							labelString: pressureLabel
						},
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxy
						}
					}]*/
				},	
				animation: {
					 onComplete: function(animation) {
						$('#canvas_value').val(this.toBase64Image());
					}
				}
			}
		});
	} else {
		var lineChart = new Chart(canvas , {
			type: "line",			
			data:  lineChartData,
			pointDotRadius: 10,
			scaleShowVerticalLines: false,
			scaleGridLineColor: "black",
			options: {
				elements: {
					line: {
						tension: 0
					},
					point: {
						radius: 0
					}
				},
				scales: {	
					x: {
						title: {
							display: true,
							text: 'Temperatur (' + getUnit('temp') + ')'
						},
						display: true,
						type: 'linear',
						position: 'bottom',			
						gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1
						},					
						ticks: {
							beginAtZero: false,	
							min: 32,
							max: maxx			
						}
					},
					y: {
						title: {
							display: true,
							text: 'Druck (' + getUnit('druck') + ')'
						},
						display: true,
						gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1,					
						},			
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxy
						}
					}	
					/*			
					xAxes: [{
						display: true,
						type: 'linear',
						position: 'bottom',			
						gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1
						},
						scaleLabel: {
							display: true,
							labelString: 'Temperatur (' + getUnit('temp') + ')'
						},
						ticks: {
							beginAtZero: false,	
							min: 32,
							max: maxx			
						}
					}],
					yAxes: [{
						display: true,
							gridLines: {
							color: 'gray',
							zeroLineColor: 'gray',
							zeroLineWidth: 1,					
						},
						scaleLabel: {
							display: true,
							labelString: 'Druck (' + getUnit('druck') + ')'
						},
						ticks: {
							beginAtZero: true,
							//max: Math.round(maxy/10)*10
							max: maxy
						}
					}]
					*/
				},	
				animation: {
					 onComplete: function(animation) {
						$('#canvas_value').val(this.toBase64Image());
					}
				}
			}
		});
	}
	
	$('#dichtung_generate_pdf_submit').css('display','block');
	
	return lineChart;
}

function removeChart() {
	$('.chartjs-hidden-iframe').remove();
	$('#dichtung_chart_canvas').remove();
	$('#dichtung_chart').html("");
	$('#dichtung_chart').append('<canvas id="dichtung_chart_canvas"></canvas>');
}

function getAndBuildDichtungNachSelect() {
	var output = '';
		
	output += '<option value="1">' + getTranslation('DichtungNach1') + '</option>';
	output += '<option value="2">' + getTranslation('DichtungNach2') + '</option>';
	output += '<option value="6">' + getTranslation('DichtungNach6') + '</option>';
	
	$('#auslegung_df_dichtung_nach select').empty().append(output);
	
	if(loadDataObj && loadDataObj['dichtung_nach'] != '') {
		$('#auslegung_df_dichtung_nach select').val(loadDataObj['dichtung_nach']);
		//loadDataObj['dichtung_nach'] = '';
		
		if(loadDataObj['medium'] != '') {
			$('#auslegung_df_dichtung_nach select').prop('disabled',true);
			$('#auslegung_df_dichtung_nach select').addClass('disabled');			
		}
	}
	
	
	getAndBuildFlanschNachSelect(flanschNachLink);
	
	changeDichtungNachSelect();
}

/* Falsch normal-bg */
function changeDichtungNachSelect() {
	$('#auslegung_df_dichtung_nach select').change(function() {
		activeCalcButton();
		getAndbuildDruckstufeSelect(druckstufeLink);
	});
}

function selectFirstDichtungNachOption() {
	$('#auslegung_df_dichtung_nach select').val($('#auslegung_df_dichtung_nach select option:first-child').val());
}

function getAndBuildFlanschNachSelect(flanschNachLink) {
	var textid = 72;	
	
	$.ajax({
		url: flanschNachLink,
		type: 'POST',
		data: {getFlanschNach: true, lang: getMediaListLanguage(), tid: textid},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildFlanschNachSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildFlanschNachSelect(data) {
	var output = '';
	var zwischen = $('#auslegung_df_flansch_nach select').val();

	var lastSavedFlanschNach = $('#auslegung_df_flansch_nach select option:selected').val();

	if(data != 'no data' && data != null && data.length > 0) {
		$.each(data, function(key,value) {

			var lastSelected = '';

			if(lastSavedFlanschNach  == value.id) {
				lastSelected = 'selected';
			}

			if(value.id != '' && value.name != '') {
				if(loadDataObj && loadDataObj['flansch_nach'] == value.id && loadDataObj['flansch_nach'] != '') {
					output += '<option selected="selected" value="' + value.id + '" data-name="' + value.name + '">' + value.name + '</option>';
					//loadDataObj['flansch_nach'] = '';
				} else {
					output += '<option ' + lastSelected + ' value="' + value.id + '" data-name="' + value.name + '">' + value.name + '</option>';
				}							
			}
		});
	}	
	
	$('#auslegung_df_flansch_nach select').empty().append(output);
	
	if(zwischen == 72) {
		$('#auslegung_df_flansch_nach select').val(72);
	}
		
	getAndBuildFlanschformSelect(flanschformLink);	
}

function getAndBuildFlanschformSelect(flanschformLink) {
	$.ajax({
		url: flanschformLink,
		type: 'POST',
		data: {getFlanschform: true, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildFlanschformSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});	
}

function buildFlanschformSelect(data) {
	var output = '';

	var lastSavedFlanschform = $('#auslegung_df_flanschform select option:selected').val();
	
	if(data != 'no data' && data != null && data.length > 0) {
		$.each(data, function(key, value) {

			var lastSelected = '';

			if(lastSavedFlanschform  == value.id) {
				lastSelected = 'selected';
			}

			if(value.faf_Nr != '' && value.faf_Bez != '') {
				if(loadDataObj && loadDataObj['flanschform'] == value.id && loadDataObj['flanschform'] != '') {
					output +=	'<option selected="selected" value="' + value.id + '">' + value.name + '</option>';		
					//loadDataObj['flanschform'] = '';
				} else {
					output +=	'<option ' + lastSelected + ' value="' + value.id + '">' + value.name + '</option>';		
				}
				
			}		
		});
	}	
	
	$('#auslegung_df_flanschform select').empty().append(output);
	
	getAndbuildDruckstufeSelect(druckstufeLink);
}

function changeFlanschformSelect() {
	$('#auslegung_df_flanschform select').change(function() {
		activeCalcButton();
		getAndbuildDruckstufeSelect(druckstufeLink);
	});
}

function getAndbuildDruckstufeSelect(druckstufeLink) {
	var dichtung_nach = $('#auslegung_df_dichtung_nach select').val();
	var flansch_nach = $('#auslegung_df_flansch_nach select option:selected').attr('data-name');
	var flanschform = $('#auslegung_df_flanschform select').val();

	if($('#auslegung_df_flansch_nach select option:selected').val() == 72) {
		flansch_nach = 'ungenormt';
	}
	
	$.ajax({
		url: druckstufeLink,
		type: 'POST',
		data: {getDruckstufe: true, dichtungnach:dichtung_nach, flanschnach:flansch_nach, flanschform:flanschform},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildDruckstufeSelect(data,flansch_nach);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildDruckstufeSelect(data,flansch_nach) {
	var output = '';
	
	var betriebsdruck = $('#dichtung_betriebsdruck_input').val();
	var medium = $('#dichtung_medium select').val();

	var lastSavedDruckstufe = $('#auslegung_df_druckstufe select option:selected').val();
	
	betriebsdruck = showValueFormat('psi','bar',parseFloatIn(betriebsdruck));

	if(data != 'no data' && data != null && data.length > 0) {
		
		$.each(data, function(key, value) {

			var lastSelected = ''

			if(value.sra_Nr != '' && value.name != '') {

				if(parseFloatOut(value.flansch) == lastSavedDruckstufe) {
					lastSelected = 'selected';
				}

				if(betriebsdruck > 0) {
					if(flansch_nach == 'ГOCT') {
						if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {
							if(parseFloatIn(value.flansch) >= parseFloatIn(betriebsdruck)) {
								output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">PN ' + parseFloatOut(value.flansch) + '</option>';
							}							
							//loadDataObj['druckstufe'] = '';
						} else {
							if(parseFloatIn(value.flansch) >= parseFloatIn(betriebsdruck)) {
								output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">PN ' + parseFloatOut(value.flansch) + '</option>';
							}								
						}						
					} else {				
						if(!isNaN(value.filter)) {
							if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {							
								if(parseFloatIn(value.filter) >= parseFloatIn(betriebsdruck)) {
									output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
									//loadDataObj['druckstufe'] = '';
								}
							} else {
								if(parseFloatIn(value.filter) >= parseFloatIn(betriebsdruck)) {
									output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
								}
							}	
						} else {
							if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {							
								if(parseFloatIn(value.flansch) >= parseFloatIn(betriebsdruck)) {
									output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
									//loadDataObj['druckstufe'] = '';
								}
							} else {
								if(parseFloatIn(value.flansch) >= parseFloatIn(betriebsdruck)) {
									output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
								}
							}								
						}										
					}
				} else {			
					if(flansch_nach == 'ГOCT') {
						if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {
							output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">PN ' + parseFloatOut(value.flansch) + '</option>';
							//loadDataObj['druckstufe'] = '';
						} else {
							output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">PN ' + parseFloatOut(value.flansch) + '</option>';
						}						
					} else {
						if(!isNaN(value.filter)) {
							if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {
								output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
								//loadDataObj['druckstufe'] = '';
							} else {
								output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
							}
						} else {
							if(loadDataObj && loadDataObj['druckstufe'] == value.flansch && loadDataObj['druckstufe'] != '') {
								output +=	'<option selected="selected" value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
								//loadDataObj['druckstufe'] = '';
							} else {
								output +=	'<option ' + lastSelected + ' value="' + parseFloatOut(value.flansch) + '">' + flansch_nach + ' ' + parseFloatOut(value.flansch) + '</option>';	
							}
						}
						
					}
				}
			}			
		});
	}	
	
	$('#auslegung_df_druckstufe select').empty().append(output);
	
	getAndbuildGroesseDNSelectSelect(groessednLink);
}

function changeDruckstufeSelect() {
	$('#auslegung_df_druckstufe select').change(function() {
		activeCalcButton();
		getAndbuildGroesseDNSelectSelect(groessednLink);		
	});
}

function getAndbuildGroesseDNSelectSelect(groessednLink) {
	var dichtung_nach = $('#auslegung_df_dichtung_nach select').val();
	var flansch_nach = $('#auslegung_df_flansch_nach select option:selected').attr('data-name');
	var flanschform = $('#auslegung_df_flanschform select').val();
	var druckstufe = parseFloatIn($('#auslegung_df_druckstufe select').val());
	
	if($('#auslegung_df_flansch_nach select option:selected').val() == 72) {
		flansch_nach = 'ungenormt';
	}

	$.ajax({
		url: groessednLink,
		type: 'POST',
		data: {getGroesseDN: true, dichtungnach:dichtung_nach, flanschnach:flansch_nach, flanschform:flanschform, druckstufe:druckstufe, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);

		buildGroesseDNSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}


function buildGroesseDNSelect(data) {
	
	var lastSavedDN = $('#auslegung_df_groessedn select option:selected').text();
	
	var noChecked = true;

	var output = '';
	
	if(data.lang && data.lang[88] && data.lang[242] && data.lang[2]) {
		var output = '<option value="" data-dn="DN" data-schrauben="' + data.lang[88] + '" data-durchmesser="' + data.lang[242] + '" data-bezeichnung="' + data.lang[2] + '"></option>';
	}
	
	if(data != 'no data' && data.groesse != null && data.groesse.length > 0) {
		$.each(data.groesse, function(key, value) {		
			var dn = value.DN; 		
			var schrauben = value.AnzSchrauben;
			var bezeichnung = value.Bezeichnung;
			
			var c2 = '';

			if(value.c2 != 'undefined' && value.c2 != null && value.c2 != '') {
				c2 = value.c2;
			}
			
			var lastSelected = '';
			
			if(lastSavedDN  == dn) {
				lastSelected = 'selected';
				noChecked = false;
			}

			if(dn == 'undefined' || dn == null || dn == '') {
				dn = '';
			}
			
			if(schrauben == 'undefined' || schrauben == null || schrauben == '') {
				schrauben = '';
			}
			
			if(value.Durchmesser) {
				var durchmesser = 'M' + value.Durchmesser;
				var durchmesser_berechnung = value.Durchmesser;
				if(durchmesser == 'undefined' || durchmesser == null || durchmesser == '') {
					durchmesser = '';
					durchmesser_berechnung = '';
				}
			}
			
			if(value.DurchmesserZ) {
				var durchmesser = value.DurchmesserZ;
				var durchmesser_berechnung = value.DurchmesserZ;
				if(durchmesser == 'undefined' || durchmesser == null || durchmesser == '') {
					durchmesser = '';
					durchmesser_berechnung = '';
				}
			}
			
			if(bezeichnung == 'undefined' || bezeichnung == null || bezeichnung == '') {
				bezeichnung = '';
			}
			
			var schraubenvalues = '';
			
			var felder = 0;
				
			$.each(value.schrauben, function(key2, value2) {
				if(value2 && value2 != '' && value2 != null && value2 != 'null') {
					schraubenvalues += ' data-schraube' + (felder+1) + ' = "' + value2 + '"';
					felder++;
				}
			});
			
			if(value.id != '') {
				if(loadDataObj && loadDataObj['groessedn'] == value.id) {

					if(c2 != '' && c2 != null && c2 != 'undefined') {
						output += '<option selected="selected" value="' + value.id + '" data-dichtleiste="' + value.dichtleiste + '" ' + schraubenvalues + ' data-felder="' + felder + '" data-dn="' + dn  + '" data-schrauben="' + schrauben  + '" data-durchmesser-zoll="' + value.DurchmesserZoll + '" data-durchmesser="' + durchmesser + '" data-durchmesser-berechnung="' + durchmesser_berechnung + '" data-bezeichnung="' + bezeichnung  + '" data-c2="' + c2  + '">' + dn + '</option>';
					} else {
						output += '<option selected="selected" value="' + value.id + '" data-dichtleiste="' + value.dichtleiste + '" ' + schraubenvalues + ' data-felder="' + felder + '" data-dn="' + dn  + '" data-schrauben="' + schrauben  + '" data-durchmesser-zoll="' + value.DurchmesserZoll + '" data-durchmesser="' + durchmesser + '" data-durchmesser-berechnung="' + durchmesser_berechnung + '" data-bezeichnung="' + bezeichnung  + '">' + dn + '</option>';
					}
				} else {

					if(c2 != '' && c2 != null && c2 != 'undefined') {
						output += '<option ' + lastSelected + ' value="' + value.id + '" data-dichtleiste="' + value.dichtleiste + '" ' + schraubenvalues + ' data-felder="' + felder + '" data-dn="' + dn  + '" data-schrauben="' + schrauben  + '" data-durchmesser-zoll="' + value.DurchmesserZoll + '" data-durchmesser="' + durchmesser + '" data-durchmesser-berechnung="' + durchmesser_berechnung + '" data-bezeichnung="' + bezeichnung  + '" data-c2="' + c2  + '">' + dn + '</option>';
					} else {						
						output += '<option ' + lastSelected + ' value="' + value.id + '" data-dichtleiste="' + value.dichtleiste + '" ' + schraubenvalues + ' data-felder="' + felder + '" data-dn="' + dn  + '" data-schrauben="' + schrauben  + '" data-durchmesser-zoll="' + value.DurchmesserZoll + '" data-durchmesser="' + durchmesser + '" data-durchmesser-berechnung="' + durchmesser_berechnung + '" data-bezeichnung="' + bezeichnung  + '">' + dn + '</option>';
					}
				}				
			}
		});			
	}
	
	$('#auslegung_df_groessedn').empty().append('<select name="tx_novadisc_selector[novadisc][auslegung_df_groessedn]"></select>');
	$('#auslegung_df_groessedn select').append(output);
		
	$.widget( "custom.grossednselectmenu", $.ui.selectmenu, {
		_renderItem: function( ul, item ) {
			
			if(item.index == 0) {
				var li = $('<li class="ui-state-disabled first-option-in-select select-grossedn">'),wrapper = $( '<span class="table-row-data">', { text: "" } );
			} else {
				var li = $('<li>'),wrapper = $( '<span class="table-row-data select-grossedn">', { text: "" } );
			}
									
			$( '<span>', { 
				text: item.element.attr( "data-dn" )
			}).addClass('dn-data').appendTo( wrapper );
			
			$( '<span>', { 
				text: item.element.attr( "data-schrauben" )
			}).addClass('schrauben-data').appendTo( wrapper );
			
			if($('#auslegung_df_flansch_nach select option:selected').val() == 'fest2' && item.index != 0) {
				$( '<span>', { 
					text: item.element.attr( "data-durchmesser-zoll" )
				}).addClass('durchmesser-data').appendTo( wrapper );
			} else {
				$( '<span>', { 
					text: item.element.attr( "data-durchmesser" )
				}).addClass('durchmesser-data').appendTo( wrapper );
			}
			
			$( '<span>', { 
				text: item.element.attr( "data-bezeichnung" )
			}).addClass('bezeichnung-data').appendTo( wrapper );
			
			return li.append( wrapper ).appendTo( ul.addClass('filled-ul-list') );
		}
    });
	
	$("#auslegung_df_groessedn select").grossednselectmenu({
		change: function(event, ui) {
			
			activeCalcButton();
			
			if(ui.item.element.attr('data-schrauben') && ui.item.element.attr('data-schrauben') != '') {				
				$('#auslegung_schrauben_anzahl').val(ui.item.element.attr('data-schrauben'));
			}
			if(ui.item.element.attr('data-durchmesser') && ui.item.element.attr('data-durchmesser') != '') {				
				if($('#auslegung_schrauben_art select').val() == 3) {
					$('#auslegung-schrauben-text').val(ui.item.element.attr('data-durchmesser-zoll') + '"');
				} else {
					$('#auslegung-schrauben-text').val(ui.item.element.attr('data-durchmesser'));
				}
				
			}
			var anzahlFelder = 0;
			anzahlFelder = parseInt($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
			changeAbmessungFields(anzahlFelder,false);
		},		
	}).grossednselectmenu( "menuWidget" ).addClass( "ui-menu-icons" );
	
	if(lastSavedDN == '') {
		$('#auslegung_df_groessedn select').prop("selectedIndex",1).grossednselectmenu('refresh');
	}
	
	
	var ungenormt = $('#auslegung_df_flansch_nach select').val();

	// index 0 is the label, skip to first real option by Dennis Stelten, 31.08.2026
	if(ungenormt != 72 && $('#auslegung_df_groessedn select').prop('selectedIndex') === 0) {
		$('#auslegung_df_groessedn select').prop('selectedIndex', 1).grossednselectmenu('refresh');
	}

	if(ungenormt == 72) {
		$('#auslegung_schrauben_anzahl').val($('#auslegung_calculate_area_anzahl_schrauben').val());
	} else {
		
		if(loadDataObj && loadDataObj['anzahl'] != '') {
			$('#auslegung_schrauben_anzahl').val(loadDataObj['anzahl']);
			//loadDataObj['anzahl'] = '';
		} else {
			$('#auslegung_schrauben_anzahl').val($('#auslegung_df_groessedn select option:selected').attr('data-schrauben'));
		}
	}
	
	if($('#auslegung_schrauben_art select').val() == 3) {
		$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser-zoll') + '"');
	} else {
		$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser'));
	}	
	
	$('.abmessung-fields').removeClass('normal-bg');
	$('.abmessung-fields').removeClass('inactive');
	
	if(noChecked == true) {
		$('#auslegung_df_groessedn select').prop("selectedIndex",1).grossednselectmenu('refresh');
	}
		
	var anzahlFelder = 0;
	anzahlFelder = parseInt($('#auslegung_df_groessedn select option:selected').attr('data-felder'));

	if(loadDataObj && loadDataObj['groessedn'] != '') {		
		$('#auslegung_df_groessedn select').val(loadDataObj['groessedn']).grossednselectmenu('refresh');
		if($('#auslegung_schrauben_art select').val() == 3) {
			$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser-zoll') + '"');
		} else {
			$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser'));
		}	
		//loadDataObj['groessedn'] = '';
	}

	
	

	changeAbmessungFields(anzahlFelder,false);	
}

function changeAbmessungFields(anzahlFelder,field) {
	switch(anzahlFelder) {
		case 2:
			if(field == false) {	
				
				var abmessung1 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1'));
				var abmessung2 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2'));
				
				if(isImperial == 'false') {
					$('#abmessung-1').val("").val(abmessung1);
					$('#abmessung-2').val("").val(abmessung2);
				} else {
					$('#abmessung-1').val("").val(parseFloatIn(abmessung1,3));
					$('#abmessung-2').val("").val(parseFloatIn(abmessung2,3));
				}

				$('#abmessung-1').attr('data-abm-1',abmessung1);
				$('#abmessung-2').attr('data-abm-2',abmessung2);
				
				$('#abmessung-3').addClass('inactive');
				$('#abmessung-4').addClass('inactive');	
				
				if(isImperial == 'false') {
					var dichtungsbreite = $('#auslegung_df_groessedn select option:selected').attr('data-schraube1') + ' x ' + $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste') + ' ' + getUnit('mm');
				} else {
					var dichtungsbreite = parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1')),3) + ' x ' + parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste')),3) + ' ' + getUnit('mm');
				}				

				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1')));
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste')));
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz',showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste')));

				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				
				getAndSetVerpressteFlaeche(2, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), false, '', '');
								
				if(loadDataObj && loadDataObj['abmessungen_1'] != '') {
					$('#abmessung-1').val(loadDataObj['abmessungen_1']);
					//loadDataObj['abmessungen_1'] = '';
				}
	
				if(loadDataObj && loadDataObj['abmessungen_2'] != '') {
					$('#abmessung-2').val(loadDataObj['abmessungen_2']);
					//loadDataObj['abmessungen_2'] = '';
				}
								
			} else {	
				if(isImperial == 'false') {
					var a = parseInt($('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz'));
					var b = parseInt($('#abmessung-2').val());
				} else {
					var a = parseFloatIn($('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz'),3);
					var b = parseFloatIn($('#abmessung-2').val(),3);
				}
				
				if(a > b) {
					if(isImperial == 'false') {
						var dichtungsbreite = $('#abmessung-1').val() + ' x ' + $('#abmessung-2').val()  + ' ' + getUnit('mm');			
					} else {
						var dichtungsbreite = parseFloatIn($('#abmessung-1').val(),3) + ' x ' + parseFloatIn($('#abmessung-2').val(),3)  + ' ' + getUnit('mm');			
					}							
				} else {
					if(isImperial == 'false') {
						var dichtungsbreite = $('#abmessung-1').val() + ' x ' + a  + ' ' + getUnit('mm');
					} else {
						var dichtungsbreite = parseFloatIn($('#abmessung-1').val(),3) + ' x ' + parseFloatIn(a,3)  + ' ' + getUnit('mm');
					}					
				}

				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',$('#abmessung-1').val());
				
				if(a > b) {
					$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',$('#abmessung-2').val());
				} else {
					$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',a);
				}
								
				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);

				if(a > b) {
					getAndSetVerpressteFlaeche(2, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), true,  $('#abmessung-1').val(),  $('#abmessung-2').val());
				} else {
					getAndSetVerpressteFlaeche(2, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), true,  $('#abmessung-1').val(),  a);
				}
			}	
			
			break;
		case 3:
		
			if(field == false) {			

				var abmessung1 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1'));
				var abmessung2 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2'));
				var abmessung3 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube3'));

				if(isImperial == 'false') {
					$('#abmessung-1').val("").val(abmessung1);
					$('#abmessung-2').val("").val(abmessung2);
					$('#abmessung-3').val("").val(abmessung3);
				} else {
					$('#abmessung-1').val("").val(parseFloatIn(abmessung1,3));
					$('#abmessung-2').val("").val(parseFloatIn(abmessung2,3));
					$('#abmessung-3').val("").val(parseFloatIn(abmessung3,3));
				}

				$('#abmessung-1').attr('data-abm-1',abmessung1);
				$('#abmessung-2').attr('data-abm-2',abmessung2);
				$('#abmessung-3').attr('data-abm-3',abmessung3);

				$('#abmessung-3').addClass('normal-bg');
				$('#abmessung-4').addClass('inactive');				

				if(isImperial == 'false') {
					var dichtungsbreite = $('#auslegung_df_groessedn select option:selected').attr('data-schraube1') + ' x ' + $('#auslegung_df_groessedn select option:selected').attr('data-schraube2') + ' ' + getUnit('mm');
				} else {
					var dichtungsbreite = parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1')),3) + ' x ' + parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2')),3) + ' ' + getUnit('mm');
				}

				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1'));
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2'));
				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);		
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				getAndSetVerpressteFlaeche(3, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), false, '', '');
			
				if(loadDataObj && loadDataObj['abmessungen_1'] != '') {
					$('#abmessung-1').val(loadDataObj['abmessungen_1']);
					//loadDataObj['abmessungen_1'] = '';
				}
	
				if(loadDataObj && loadDataObj['abmessungen_2'] != '') {
					$('#abmessung-2').val(loadDataObj['abmessungen_2']);
					//loadDataObj['abmessungen_2'] = '';
				}
				
				if(loadDataObj && loadDataObj['abmessungen_3'] != '') {
					$('#abmessung-3').val(loadDataObj['abmessungen_3']);
					//loadDataObj['abmessungen_3'] = '';
				}
			
			} else {
				var dichtungsbreite = $('#abmessung-1').val() + ' x ' + $('#abmessung-2').val()  + ' ' + getUnit('mm');

				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',$('#abmessung-1').val());
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',$('#abmessung-2').val());
				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);		
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				getAndSetVerpressteFlaeche(3, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), true,  $('#abmessung-1').val(),  $('#abmessung-2').val());
			}
			
			break;
		case 4:
		
			if(field == false) {
				
				var abmessung1 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube1'));
				var abmessung2 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2'));
				var abmessung3 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube3'));
				var abmessung4 = showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube4'));
								
				if(isImperial == 'false') {
					$('#abmessung-1').val("").val(abmessung1);
					$('#abmessung-2').val("").val(abmessung2);
					$('#abmessung-3').val("").val(abmessung3);
					$('#abmessung-4').val("").val(abmessung4);
				} else {
					$('#abmessung-1').val("").val(parseFloatIn(abmessung1,3));
					$('#abmessung-2').val("").val(parseFloatIn(abmessung2,3));
					$('#abmessung-3').val("").val(parseFloatIn(abmessung3,3));
					$('#abmessung-4').val("").val(parseFloatIn(abmessung4,3));
				}

				$('#abmessung-1').attr('data-abm-1',abmessung1);
				$('#abmessung-2').attr('data-abm-2',abmessung2);
				$('#abmessung-3').attr('data-abm-3',abmessung3);
				$('#abmessung-4').attr('data-abm-4',abmessung4);

				$('#abmessung-1').addClass('normal-bg');
				$('#abmessung-4').addClass('normal-bg');				

				if(isImperial == 'false') {
					var dichtungsbreite = $('#auslegung_df_groessedn select option:selected').attr('data-schraube2') + ' x ' + $('#auslegung_df_groessedn select option:selected').attr('data-schraube3') + ' ' + getUnit('mm');
				} else {
					var dichtungsbreite = parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2')),3) + ' x ' + parseFloatIn(showValueFormat('mm','in',$('#auslegung_df_groessedn select option:selected').attr('data-schraube3')),3) + ' ' + getUnit('mm');
				}

				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',$('#auslegung_df_groessedn select option:selected').attr('data-schraube2'));
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',$('#auslegung_df_groessedn select option:selected').attr('data-schraube3'));
				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);		
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);	
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				getAndSetVerpressteFlaeche(4, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), false, '', '');
			
				if(loadDataObj && loadDataObj['abmessungen_1'] != '') {
					$('#abmessung-1').val(loadDataObj['abmessungen_1']);
					//loadDataObj['abmessungen_1'] = '';
				}
	
				if(loadDataObj && loadDataObj['abmessungen_2'] != '') {
					$('#abmessung-2').val(loadDataObj['abmessungen_2']);
					//loadDataObj['abmessungen_2'] = '';
				}
				
				if(loadDataObj && loadDataObj['abmessungen_3'] != '') {
					$('#abmessung-3').val(loadDataObj['abmessungen_3']);
					//loadDataObj['abmessungen_3'] = '';
				}
				
				if(loadDataObj && loadDataObj['abmessungen_4'] != '') {
					$('#abmessungen-4').val(loadDataObj['abmessungen_4']);
					//loadDataObj['abmessungen_4'] = '';
				}
			} else {
				var dichtungsbreite = $('#abmessung-2').val() + ' x ' + $('#abmessung-3').val()  + ' ' + getUnit('mm');
	
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',$('#abmessung-2').val());
				$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',$('#abmessung-3').val());
				$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);	
				$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
				$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				getAndSetVerpressteFlaeche(4, $('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste'), true,  $('#abmessung-1').val(),  $('#abmessung-2').val());
			}
			
			
			break;
		default: 
			
	}
	
	calcPressungsbereich();
	getDataFromSchrauben(getschraubendataLink, 1);
}

function getAndSetVerpressteFlaeche(fields, dichtleite, custom, schr1, schr2) {
	var z1 = 0;
	var z2 = 0;
	var z3 = 0;
	var z4 = 0;
	var z5 = 0;
	var schraube1 = 0;
	var schraube2 = 0;
	var verpressteDichtungsbreite = 0;
	var breitedicke = '';

	switch(fields) {
		case 2: 
			schraube1 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube1')));
			schraube2 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-dichtleiste')));

			if(custom == true) {
				schraube1 = parseFloatIn(schr1);
				schraube2 = parseFloatIn(schr2);
			}
			
			if(isNaN(schraube1)) {
				schraube1 = 0;
			}
			
			if(isNaN(schraube2)) {
				schraube2 = 0;
			}

			if(schraube2 > schraube1) {
				z1 = Math.pow(schraube1 / 2,2) * Math.PI;
				z2 = Math.pow(schraube2 / 2,2) * Math.PI;
				
				verpressteDichtungsbreite = (schraube2 - schraube1) / 2;
				
				if(isImperial == 'false') {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
				} else {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
				}
					
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(z5,2) + ':1');

				if(isImperial == 'false') {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,2));
				} else {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,6));
				}
				
			} else if(schraube2 < schraube1) {
				
				z1 = Math.pow(schraube2 / 2,2) * Math.PI;
				z2 = Math.pow(schraube1 / 2,2) * Math.PI;
				
				verpressteDichtungsbreite = (schraube1 - schraube2) / 2;			

				if(isImperial == 'false') {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
				} else {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
				}
					
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(z5,2) + ':1');

				if(isImperial == 'false') {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,2));
				} else {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,6));
				}			
				
			}
			
			break;
		case 3: 
			schraube1 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube1')));
			schraube2 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube2')));
		
			if(custom == true) {
				schraube1 = parseFloatIn(schr1);
				schraube2 = parseFloatIn(schr2);
			}
			
			if(isNaN(schraube1)) {
				schraube1 = 0;
			}
			
			if(isNaN(schraube2)) {
				schraube2 = 0;
			}

			if(schraube2 > schraube1) {
				z1 = Math.pow(schraube1 / 2,2) * Math.PI;
				z2 = Math.pow(schraube2 / 2,2) * Math.PI;
				
				verpressteDichtungsbreite = (schraube2 - schraube1) / 2;
								
				if(isImperial == 'false') {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
				} else {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
				}				
				
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(z5,2) + ':1');
				if(isImperial == 'false') {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,2));
				} else {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,6));
				}	
				
			} else {
				getDialog('Error',texteFromDB[161]);
				//console.log('1');
			}
			
			break;
		case 4:
			schraube1 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube2')));
			schraube2 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube3')));
				
			if(custom == true) {
				schraube1 = parseFloatIn(schr1);
				schraube2 = parseFloatIn(schr2);
			}
			
			if(isNaN(schraube1)) {
				schraube1 = 0;
			}
			
			if(isNaN(schraube2)) {
				schraube2 = 0;
			}
			
			if(schraube2 > schraube1) {
				z1 = Math.pow(schraube1 / 2,2) * Math.PI;
				z2 = Math.pow(schraube2 / 2,2) * Math.PI;
				
				verpressteDichtungsbreite = (schraube2 - schraube1) / 2;
				
				if(isImperial == 'false') {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
				} else {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
				}
				
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(z5,2) + ':1');
				if(isImperial == 'false') {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,2));	
				} else {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,6));	
				}
							
			} else {
				getDialog('Error',texteFromDB[161]);				
			}
			
			break;
		case 5:
			schraube1 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube2')));
			schraube2 = showValueFormat('mm','in',parseFloatIn($('#auslegung_df_groessedn select option:selected').attr('data-schraube3')));
					
			if(custom == true) {
				schraube1 = parseFloatIn(schr1);
				schraube2 = parseFloatIn(schr2);
			}
				
			if(isNaN(schraube1)) {
				schraube1 = 0;
			}
				
			if(isNaN(schraube2)) {
				schraube2 = 0;
			}
				
			if(schraube2 > schraube1) {
				z1 = Math.pow(schraube1 / 2,2) * Math.PI;
				z2 = Math.pow(schraube2 / 2,2) * Math.PI;
					
				verpressteDichtungsbreite = (schraube2 - schraube1) / 2;
					
				if(isImperial == 'false') {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
				} else {
					z5 = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
				}
					
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(z5,2) + ':1');
				if(isImperial == 'false') {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,2));	
				} else {
					$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(z5,6));	
				}
								
			} else {
				getDialog('Error',texteFromDB[161]);				
			}
				
			break;
		case 6:
			break;
	}
	
	if(z2 > z1) {
		z3 = z2 - z1;
		
		if(isImperial == 'false') {
			$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(z3,0));
			$('#auslegung_verpresste_dichtungsbreite input.check-input').val(parseFloatOut(verpressteDichtungsbreite + 0.01,1));
		} else {
			$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(z3,3));
			$('#auslegung_verpresste_dichtungsbreite input.check-input').val(parseFloatOut(verpressteDichtungsbreite,3));
		}
	

		if(loadDataObj && loadDataObj['verpresste_flaeche'] != '') {
			$('#auslegung_df_verpresste_flaeche').val(loadDataObj['verpresste_flaeche']);
			//loadDataObj['verpresste_flaeche'] = '';
		}

		if(loadDataObj && loadDataObj['verpresste_dichtungsbreite'] != '') {
			$('#auslegung_verpresste_dichtungsbreite input.check-input').val(loadDataObj['verpresste_dichtungsbreite']);			
			//loadDataObj['verpresste_dichtungsbreite'] = '';
		}
		
		if(loadDataObj && loadDataObj['abmessungen_value'] != '') {
			$('#auslegung_verpresste_dichtungsbreite .addValue').text(loadDataObj['abmessungen_value']);
			$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(loadDataObj['abmessungen_value']);			
			//loadDataObj['abmessungen_value'] = '';
		}
		
		if(loadDataObj && loadDataObj['breite_dicke'] != '') {
			$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(loadDataObj['breite_dicke']);
			//loadDataObj['breite_dicke'] = '';
		}
	}
}

function getAndBuildSchraubenArtSelect(schraubenartLink) {
	$.ajax({
		url: schraubenartLink,
		type: 'POST',
		data: {getSchraubenArt: true, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildSchraubenArtSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});	
}

function buildSchraubenArtSelect(data) {
	var output = '';
	
	if(data != 'no data' && data != null && data.length > 0) {
		$.each(data, function(key, value) {
			if(value.id != '' && value.name != '') {
				if(loadDataObj && loadDataObj['schraubenart'] != '' && loadDataObj['schraubenart'] == value.id) {
					output +=	'<option selected="selected" value="' + value.id + '">' + value.name + '</option>';		
					//loadDataObj['schraubenart'] = '';
				} else {
					output +=	'<option value="' + value.id + '">' + value.name + '</option>';		
				}
			}		
		});
	}	
	
	$('#auslegung_schrauben_art select').empty().append(output);
}

function getAndBuildWerkstoffSelect(werkstoffLink) {
	$.ajax({
		url: werkstoffLink,
		type: 'POST',
		data: {getWerkstoff: true, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildWerkstoffSelect(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildWerkstoffSelect(data) {

	var output = '<option value="" data-bez="' + data.lang[2] + '" data-werkstoffnr="' + data.lang[93] + '" data-rp="RP0.2" data-faktor="' + getTranslation('Faktor') + '" data-min="T min °C" data-max="T max °C" data-min-i="T min °F" data-max-i="T max °F"></option>';

	if(data != 'no data' && data.werkstoff != null && data.werkstoff.length > 0) {
		$.each(data.werkstoff, function(key,value) {
			var bez = value.bez;
			var kennzeichnung = value.kennzeichnung;
			var werkstoffnr = value.werkstoffnr;
			var rp = value.streckgr;
			var faktor = value.faktor;
			var min = value.tmin;
			var max = value.tmax;
			var mini = value.tmini;
			var maxi = value.tmaxi;
			
			if(bez == 'undefined' || bez == null || bez == '') {
				bez = '';
			}

			if(werkstoffnr == 'undefined' || werkstoffnr == null || werkstoffnr == '') {
				werkstoffnr = '';
			}
			
			if(rp == 'undefined' || rp == null || rp == '') {
				rp = '';
			}
			
			if(faktor == 'undefined' || faktor == null || faktor == '') {
				faktor = '';
			}
			
			if(min == 'undefined' || min == null || min == '') {
				min = '';
			}

			if(mini == 'undefined' || mini == null || mini == '') {
				mini = '';
			}
			
			if(max == 'undefined' || max == null || max == '') {
				max = '';
			}	
			
			if(maxi == 'undefined' || maxi == null || maxi == '') {
				maxi = '';
			}

			var von_dichtung = $('#dichtung_temperatur_von_input').val();
			var bis_dichtung = $('#dichtung_temperatur_bis_input').val();
			
			if(value.id != '') {
				output += '<option value="' + value.id + '" data-bez="' + bez.replace(/"/g, "&quot;") + '" data-werkstoffnr="' + werkstoffnr + '" data-rp="' + rp +'" data-faktor="' + faktor + '" data-min="' + min + '" data-max="' + max + '" data-min-i="' + mini + '" data-max-i="' + maxi + '">' + bez + '</option>';
			} 		
		});	
	}
	
	
	$('#auslegung_schrauben_werkstoff').empty().append('<select name="tx_novadisc_selector[novadisc][auslegung_schrauben_werkstoff]"></select>');
	$('#auslegung_schrauben_werkstoff select').append(output);
	
	$.widget( "custom.werkstoffselectmenu", $.ui.selectmenu, {
		_renderItem: function( ul, item ) {
			
			if(item.index == 0) {
				var li = $('<li class="ui-state-disabled first-option-in-select select-werkstoff">'),wrapper = $( '<span class="table-row-data">', { text: "" } );
			} else {
				var li = $('<li>'),wrapper = $( '<span class="table-row-data select-werkstoff">', { text: "" } );
			}			
						
			$( '<span>', { 
				html: item.element.attr( "data-bez" ).replace(/"/g, "&quot;") 
			}).addClass('bez-data').appendTo( wrapper );
			
			$( '<span>', { 
				text: item.element.attr( "data-werkstoffnr" )
			}).addClass('werkstoffnr-data').appendTo( wrapper );
			
			$( '<span>', { 
				text: item.element.attr( "data-rp" )
			}).addClass('rp-data').appendTo( wrapper );
			
			$( '<span>', { 
				text: item.element.attr( "data-faktor" )
			}).addClass('faktor-data').appendTo( wrapper );
			
			if(isImperial == 'false') {
				$( '<span>', { 
					text: item.element.attr( "data-min" )
				}).addClass('min-data').appendTo( wrapper );
				
				$( '<span>', { 
					text: item.element.attr( "data-max" )
				}).addClass('max-data').appendTo( wrapper );
			} else {
				$( '<span>', { 
					text: item.element.attr( "data-min-i" )
				}).addClass('min-data').appendTo( wrapper );
				
				$( '<span>', { 
					text: item.element.attr( "data-max-i" )
				}).addClass('max-data').appendTo( wrapper );
			}
			
			return li.append( wrapper ).appendTo( ul.addClass('filled-ul-list') );
		}
    });
	
	$("#auslegung_schrauben_werkstoff select").werkstoffselectmenu({
		change: function(event, ui) {	
			activeCalcButton();
			if(ui.item.element.attr('data-rp') && ui.item.element.attr('data-rp') != '') {

				showStreckgrenzeFormat('#auslegung_streckgrenze .addValue','#auslegung_streckgrenze input', ui.item.element.attr('data-rp'));
			}
			
			var von_dichtung_7 = parseInt($('#dichtung_temperatur_von_input').val());
			var bis_dichtung_7 = parseInt($('#dichtung_temperatur_bis_input').val());

			if(isImperial == 'false') {
				var min_7 = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min'));
				var max_7 = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max'));
			} else {
				var min_7 = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min-i'));
				var max_7 = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max-i'));
			}

			if((von_dichtung_7 == 0 && bis_dichtung_7 == 0) || (von_dichtung_7 == 32 && bis_dichtung_7 == 32)) {
		
			} else {
				if(isNaN(von_dichtung_7) == false && isNaN(bis_dichtung_7) == false && von_dichtung_7 >= min_7 && bis_dichtung_7 <= max_7) {
				
				} else {
					getDialog('Error',meldungenFromDB[7]);
					dialogspam = 1;		
				}
			}			
		}
	}).werkstoffselectmenu( "menuWidget" ).addClass( "ui-menu-icons" );
	
	$('#auslegung_schrauben_werkstoff select').val(40).werkstoffselectmenu('refresh');
	
	showStreckgrenzeFormat('#auslegung_streckgrenze .addValue','#auslegung_streckgrenze input', $('#auslegung_schrauben_werkstoff select option:selected').attr('data-rp'));

	if(loadDataObj && loadDataObj['werkstoff'] != '') {
		$('#auslegung_schrauben_werkstoff select').val(loadDataObj['werkstoff']).werkstoffselectmenu('refresh');
		//loadDataObj['werkstoff'] = '';
		
		if(loadDataObj && loadDataObj['streckgrenze'] != '') {			
			$('#auslegung_streckgrenze .addValue').html(loadDataObj['streckgrenze']);
			$('#auslegung_streckgrenze input').val(loadDataObj['streckgrenze']);
			//loadDataObj['streckgrenze'] = '';
		}
	}
}

function getAndBuildReibbeiwertSelect() {
	var arrayOne = new Array(0.08,0.09,0.10,0.11,0.12,0.13,0.14,0.15,0.16,0.17,0.18,0.20,0.24,0.30,0.35,0.40);
	var arrayTwo = new Array(0.08,0.09,0.10,0.11,0.12,0.13,0.14,0.15,0.16,0.17,0.18,0.20,0.24,0.30,0.35,0.40);
		
	buildReibbeiwertSelect(arrayOne, arrayTwo);
}

function buildReibbeiwertSelect(one,two) {
	var outputOne = '';
	var outputTwo = '';
	
	if(one != 'no data' && one != null && one.length > 0) {
		$.each(one, function(key,value) {	
			if(loadDataObj && loadDataObj['reibbeiwert_1'] != '' && loadDataObj['reibbeiwert_1'] == parseFloatOut(value,2)) {
				outputOne += '<option selected="selected" value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				//loadDataObj['reibbeiwert_1'] = '';
			} else {
				if(parseFloatIn(value,2) == 0.14 && !loadDataObj) {
					outputOne += '<option selected value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				} else {
					outputOne += '<option value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				}
			}
		});
	}
	
	if(one != 'no data' && two != null && two.length > 0) {
		$.each(two, function(key,value) {			
			if(loadDataObj && loadDataObj['reibbeiwert_2'] != '' && loadDataObj['reibbeiwert_2'] == parseFloatOut(value,2)) {
				outputTwo += '<option selected="selected" value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				//loadDataObj['reibbeiwert_2'] = '';
			} else {
				if(parseFloatIn(value,2) == 0.14 && !loadDataObj) {
					outputTwo += '<option selected value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				} else {
					outputTwo += '<option value="' + parseFloatOut(value,2) + '">' + parseFloatOut(value,2) + '</option>';
				}
			}
		});
	}	
	
	$('#auslegung_schrauben_reibbeiwert_one select').empty().append(outputOne);	
	$('#auslegung_schrauben_reibbeiwert_two select').empty().append(outputTwo);	
}

function changeReibbeiwertSelectOne() {
	$('#auslegung_schrauben_reibbeiwert_one select').change(function() {
		activeCalcButton();
	});
}

function changeReibbeiwertSelectTwo() {
	$('#auslegung_schrauben_reibbeiwert_two select').change(function() {
		activeCalcButton();
	});
}

function getAndBuildBerechnungNach(berechnungNachLink) {
	$.ajax({
		url: berechnungNachLink,
		type: 'POST',
		data: {getBerechnungNach: true, lang: getMediaListLanguage()},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		buildBerechnungNach(data);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildBerechnungNach(data) {	
	if(data[61] && data[61] != '') {
		$('#auslegung_berechnung_nach .addValue').html(data[61]);
		$('#auslegung_berechnung_nach input').val(data[61]);
	}
}

function getAndBuildCalulateArea() {
	$('#box_calculate_area').removeClass('inactive-panel');
}

function closeCalculateArea() {
	$('#box_calculate_area').addClass('inactive-panel');
}

function changeSchraubenArtSelect() {
	$('#auslegung_schrauben_art select').change(function() {
		activeCalcButton();
		if($(this).val() == 3) {
			$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser-zoll') + '"');
			getAndBuildDuchmesserAll(durchmesserAllLink,'z');
		} else {
			$('#auslegung-schrauben-text').val($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser'));
			getAndBuildDuchmesserAll(durchmesserAllLink,'m');
		}	
	});
}

function changeEvents() {
	showFieldsByChange();
	getFlaecheBerechnenByChange();		
	changeMediumSelect();	
	changeFlanschNachSelect();
	changeFlanschformSelect();
	changeDruckstufeSelect();
	changeQualitaetenSelect();
	changeSchraubenArtSelect();
	taLuftChange();
	gradeChange();
	erweiterterEinsatzbereichChange();
	dichtungsGeometrieChange();		
	customTemperaturInputChange();
	customBetriebsdruckInputChange();	
	customCheckInputChange();	
	customInputOn();
	changeOvaleVerschluesse();
	changeAbmessung1Input();
	changeAbmessung2Input();
	changeAbmessung3Input();
	changeAbmessung4Input();
	changeDichtungsdicke('normal');
	changeReibbeiwertSelectOne();
	changeReibbeiwertSelectTwo();
}

function setLanguageInCoockie(setlanguageLink) {
	var country = $('#select-country select').val();
	var medialist = $('#select-medialist-language select').val();
	var asian = $('#asian-chars .asian-input').prop('checked');
	var imperialunits = $('#imperial-units .imperial-input').prop('checked');

	$.ajax({
		url: setlanguageLink,
		type: 'POST',
		data: {setLanguage: true, country: country, medialist: medialist, asian: asian, imperial: imperialunits},
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function checkDataForPDF(dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr) {
	var textIDs = [];
	textIDs['zahlen'] = [];
	
	
	var flaechenpressungMontage = parseFloatIn($('#auslegung_auslegung_flaechenpressung_bei_montage').val());
	var pressungswertMin = parseFloatIn($('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-min'));
	var pressungswertMax = parseFloatIn($('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-max'));
	var breitedicke = parseFloatIn($('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite'));
	var flaechenPressungBetriebsdruck = parseFloatIn($('#betr-druck').attr('data-value'));
	var flaechenPressungBeiMontage = parseFloatIn($('#auslegung_auslegung_flaechenpressung_bei_montage').val());
	var streckgrenzausnutzung = parseFloatIn($('#auslegung_auslegung_streckgrenzausnutzung').attr('data-val'));
	var von_dichtung = parseInt($('#dichtung_temperatur_von_input').val());
	var bis_dichtung = parseInt($('#dichtung_temperatur_bis_input').val());

	var srwstreckgrenze = parseFloatIn($('#auslegung_streckgrenze .addValue').attr('data-srwstreckgrenze'));

	if(isImperial == 'false') {
		var min = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min'));
		var max = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max'));
	} else {
		var min = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min-i'));
		var max = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max-i'));
	}

	if((von_dichtung == 0 && bis_dichtung == 0) || (von_dichtung == 32 && bis_dichtung == 32)) {
		
	} else {
		if(isNaN(von_dichtung) == false && isNaN(bis_dichtung) == false && von_dichtung >= min && bis_dichtung <= max) {
		
		} else {
			//getDialog('Error',meldungenFromDB[7]);	
			textIDs['zahlen'].push(7);
			dialogspam = 1;
		}
	}

	
	if(isNaN(pressungswertMin) == false && isNaN(flaechenpressungMontage) == false) {
		
		if(isImperial == 'false') {
			if(flaechenpressungMontage < pressungswertMin) {
				textIDs['zahlen'].push(20);
			}
		} else {
			if(flaechenpressungMontage < showValueFormat('Nmm2','psi',pressungswertMin)) {
				textIDs['zahlen'].push(20);
			}
		}
	} 

	var boxing = parseInt($('#calculate_arae_nav .checkbox-group .nav-calc-area:checked').val());
		
	if(isNaN(breitedicke) == false && boxing != 4) {
		if(breitedicke < 5) {
			textIDs['zahlen'].push(21);
		}
	}
		
	if(isNaN(pressungswertMax) == false && isNaN(flaechenpressungMontage) == false) {
		if(isImperial == 'false') {
			if(flaechenpressungMontage > pressungswertMax) {
				textIDs['zahlen'].push(22);
			}	
		} else {
			if(flaechenpressungMontage > showValueFormat('Nmm2','psi',pressungswertMax)) {
				textIDs['zahlen'].push(22);
			}	
		}
	} 

	if(isNaN(pressungswertMin) == false && isNaN(flaechenPressungBeiMontage) == false) {
		if(isImperial == 'false') {
			if(flaechenPressungBeiMontage < 20 && (pressungswertMin < flaechenPressungBeiMontage)) {
				if($('#dichtung_qualitaeten select').val() != 22 && $('#dichtung_qualitaeten select').val() != 26) {
					textIDs['zahlen'].push(23);

					if(isNaN(srwstreckgrenze) == false) {
						if(srwstreckgrenze < 600) {
							textIDs['zahlen'].push(25);
						}						
					}
					

					if(isNaN(srwstreckgrenze) == false) {
						if(srwstreckgrenze < 440) {
							textIDs['zahlen'].push(26);
						}						
					}					
				}			
			}
		} else {
			if(flaechenPressungBeiMontage < 2900 && (pressungswertMin < flaechenPressungBeiMontage)) {
				if($('#dichtung_qualitaeten select').val() != 22 && $('#dichtung_qualitaeten select').val() != 26) {
					textIDs['zahlen'].push(23);
					
					if(isNaN(srwstreckgrenze) == false) {
						if(srwstreckgrenze < 600) {
							textIDs['zahlen'].push(25);
						}						
					}
					

					if(isNaN(srwstreckgrenze) == false) {
						if(srwstreckgrenze < 440) {
							textIDs['zahlen'].push(26);
						}						
					}		
				}			
			}
		}		
	}
	
	if(isNaN(flaechenPressungBetriebsdruck) == false && isNaN(pressungswertMin) == false) {
		if(flaechenPressungBetriebsdruck < pressungswertMin) {
			textIDs['zahlen'].push(24);
		}
	}
	
	if(isNaN(streckgrenzausnutzung) == false) {
		if(streckgrenzausnutzung < 30) {
			textIDs['zahlen'].push(28);
		}
	}
		
	if(isNaN(flaechenPressungBetriebsdruck) == false) {
		if($('#auslegung_df_flansch_nach select option:selected').val() != 72 && $('#calculate_arae_nav .nav-calc-area:checked').val() != 4) {
			if(flaechenPressungBetriebsdruck < 20) {
				textIDs['zahlen'].push(29);
			}
		}
	}
	
	if(isNaN(streckgrenzausnutzung) == false) {
		var realStreckgrenzausnutzung = getRealStreckgrenzausnutzung(dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr);
		
		if(streckgrenzausnutzung > 90 || realStreckgrenzausnutzung > 90) {
			// Fehler 61	
			textIDs['zahlen'].push(30);
			textIDs[30] = []
			textIDs[30].push(realStreckgrenzausnutzung);
		}
	}
	
	if(isNaN(streckgrenzausnutzung) == false && isNaN(flaechenPressungBetriebsdruck) == false) {
		if(streckgrenzausnutzung < 30 || (flaechenPressungBetriebsdruck < 20 && streckgrenzausnutzung < 70)) {
			textIDs['zahlen'].push(31);
		}
	}
	
	return textIDs;	
}

function checkError7() {
	var von_dichtung = parseInt($('#dichtung_temperatur_von_input').val());
	var bis_dichtung = parseInt($('#dichtung_temperatur_bis_input').val());

	if(isImperial == 'false') {
		var min = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min'));
		var max = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max'));
	} else {
		var min = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-min-i'));
		var max = parseInt($('#auslegung_schrauben_werkstoff select option:selected').attr('data-max-i'));
	}
	
	if((von_dichtung == 0 && bis_dichtung == 0) || (von_dichtung == 32 && bis_dichtung == 32)) {
		
	} else {
		if(isNaN(von_dichtung) == false && isNaN(bis_dichtung) == false && von_dichtung >= min && bis_dichtung <= max) {
		
		} else {
			dialogspam = 0;
			getDialog('Error',meldungenFromDB[7]);			
			dialogspam = 1;
		}
	}
}

function getAndBuildPDFOnDesktop(getpdfdataLink,dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr) {
		
	var textIDsStd = [50,51,52];
	
	var textIDsError = checkDataForPDF(dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr);

	$.ajax({
		url: getpdfdataLink,
		type: 'POST',
		data: {getPDFData: true, lang: getMediaListLanguage(), idStd: textIDsStd, idError: textIDsError['zahlen']},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);

		buildPDFOnDesktop(data,textIDsError);
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function buildPDFOnDesktop(data,textIDsError) {
	var outputStd = '';
	var outputError = '';
	var stdText = [];
	var extraText = [];
	
	outputStd += '<div id="standard-pdf-text">';
	
	if(data != 'no data' && data.standard != null && data.standard.length > 0) {
		$.each(data.standard, function(key,value) {	

			outputStd += '<p>' + value.txt + ' [#' + value.id + ']</p>';
			
			stdText.push(value.txt + ' [#' + value.id + ']');
		});
	}	
	
	outputStd += '</div>';
	
	outputError += '<div id="error-pdf-text">';
	
	if(data != 'no data' && data.error != null && data.error.length > 0) {
		$.each(data.error, function(key,value) {
			if(value.id == "30" && textIDsError[30]) {
				outputError += '<p>' + value.txt + ' (' + parseFloatOut(textIDsError[30][0],2) + '%) ' + ' [#' + value.id + ']</p>';
				extraText.push(value.txt + ' (' + parseFloatOut(textIDsError[30][0],2) + '%) ' + ' [#' + value.id + ']');
			} else {
				outputError += '<p>' + value.txt + ' [#' + value.id + ']</p>';
				extraText.push(value.txt + ' [#' + value.id + ']');
			}			
		});
	}
	
	outputError += '</div>';
	
	$('#pdf-blatt').html(outputError + outputStd);
	$('#pdf-standard-text textarea').val(JSON.stringify(stdText));
	$('#pdf-extra-text textarea').val(JSON.stringify(extraText));
	
	$('#auslegung_generate_pdf').removeClass('inactive');
}

function activeCalcButton() {
	$('#auslegung_berechnen button').removeAttr('disabled');
	$('#auslegung_berechnen button').removeClass('deactivated');
	$('#generate_pdf_submit').css('display','none');
	$('#eingeschlosse-flaeche-diflaeche').css('display','none');
}

function deactivateCalcButton() {
	$('#auslegung_berechnen button').addClass('deactivated');
	$('#generate_pdf_submit').css('display','inline');
}

function clickCalculate() {
	$('#auslegung_berechnen button').click(function() {		
		if($('#auslegung_df_flansch_nach select').val() == "72") {
			$('#ungenormt-wert-uebernehmen').click();
		} 

		checkError7();
		
		if(!$(this).hasClass('deactivated')) {
			deactivateCalcButton();
		
			getAndBuildPDFOnDesktop(getpdfdataLink);
			
			calcPressungsbereich();
			
			var flags = $('#auslegung_berechnen button').attr('data-flag');

			switch (flags) {
				case '1':
					getDataFromSchrauben(getschraubendataLink, 1);
					break;
				case '2':
					getDataFromSchrauben(getschraubendataLink, 2);
					break;
				case '3':
					getDataFromSchrauben(getschraubendataLink, 3);
					break;
				default:
					getDataFromSchrauben(getschraubendataLink, 1);
					break;
			} 
			
		}
	});
}

function resetOnSwitch() {
	$('#pdf-blatt').html("");
	$('#auslegung_generate_pdf').addClass('inactive');
}

function submitUngenormt() {
	$('#ungenormt-flaeche-berechnen').click(function() {
		
		var schraubenanzahl = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val());

		if(schraubenanzahl != '' && schraubenanzahl > 0) {

			var box = parseInt($('#calculate_arae_nav .checkbox-group .nav-calc-area:checked').val());
			
			switch (box) {
				case 1:
					changeDichtungsgeometrieKreisFlaeche('calculate',box);
					break;
				case 2: 
					changeDichtungsgeometrieRechteckFlaeche('calculate',box);
					break;
				case 3: 
					changeDichtungsgeometrieOvalFlaeche('calculate',box);
					break;
				case 4:
					changeDichtungsgeometrieKomplexeFlaeche('calculate',box);
					break;
				case 5:
					changeDichtungsgeometrieKreisFlaecheOptimiert('calculate',box);
					break;
				case 6:
					changeDichtungsgeometrieRechteckFlaecheOptimiert('calculate',box);
					break;
			} 
			activeCalcButton();
		} else {
			deactivateCalcButton();
			$('#generate_pdf_submit').css('display','none');
			getDialog('Error',meldungenFromDB[1]);
		}
	});
	
	$('#ungenormt-wert-uebernehmen').click(function() {
		
		var schraubenanzahl = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val());

		if(schraubenanzahl != '' && schraubenanzahl > 0) {
			
			var box = parseInt($('#calculate_arae_nav .checkbox-group .nav-calc-area:checked').val());
		
			switch (box) {
				case 1:
					changeDichtungsgeometrieKreisFlaeche('submit',box);
					break;
				case 2: 
					changeDichtungsgeometrieRechteckFlaeche('submit',box);
					break;
				case 3: 
					changeDichtungsgeometrieOvalFlaeche('submit',box);
					break;
				case 4:
					changeDichtungsgeometrieKomplexeFlaeche('submit',box);				
					break;
				case 5:
					changeDichtungsgeometrieKreisFlaecheOptimiert('submit',box);
					break;
				case 6:
					changeDichtungsgeometrieRechteckFlaecheOptimiert('submit',box);
					break;

			} 
			activeCalcButton();
			calcPressungsbereich();
			getAndBuildPDFOnDesktop(getpdfdataLink);
		} else {
			deactivateCalcButton();
			$('#generate_pdf_submit').css('display','none');
			getDialog('Error',meldungenFromDB[1]);
		}		
	});
}

function changeDichtungsgeometrieKreisFlaeche(status,box) {
	var aussendurchmesser = parseFloatIn($('#auslegung_calculate_area_ring_aussen-p1 input').val());
	var innendurchmesser = parseFloatIn($('#auslegung_calculate_area_ring_innen-p1 input').val());
	var schraubendurchmesser = parseFloatIn($('#auslegung_calculate_area_schrauben_durchmesser-p1 input').val());
	var schraubenanzahl = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val());
	
	if(status == 'calculate' || status == 'submit') {
		if(aussendurchmesser >= innendurchmesser) {
			var z1 = Math.pow((aussendurchmesser/2),2) * Math.PI;
			var z2 = Math.pow((innendurchmesser/2),2) * Math.PI;
			var z3 = z1 - z2;
			var z4 = 0;
			
			if(schraubenanzahl > 0 && schraubendurchmesser > 0) {
				z4 = (Math.pow((schraubendurchmesser/2),2) * Math.PI) * schraubenanzahl;
				z3 = z3 - z4;
			}
			
			if(z3 < 0 || (((aussendurchmesser - innendurchmesser) / 2) <= schraubendurchmesser)) {
				getDialog('Error',texteFromDB[162]);
			} else {
				$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(z3,2));
			}			
		} else {
			getDialog('Error',texteFromDB[161]);
			//console.log('1');
		}
	}
	
	if(status == 'submit') {
		if(isImperial == 'false') {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text(),0);
		} else {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text());
		}

		var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);
		
		if(isImperial == 'false') {
			var dichtungsbreite = innendurchmesser + ' x ' + aussendurchmesser  + ' ' + getUnit('mm');
		} else {
			var dichtungsbreite = parseFloatOut(innendurchmesser,3) + ' x ' + parseFloatOut(aussendurchmesser,3)  + ' ' + getUnit('mm');
		}
		
	
		getAndSetVerpressteFlaeche(2, '', true, innendurchmesser, aussendurchmesser);
		
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
		$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
		$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
		
		
		$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');
		
		if(zEnd > 0) {
			if(isImperial == 'false') {
				$('#auslegung_df_verpresste_flaeche').val(zEnd);		
			} else {
				$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(zEnd,2));		
			}					
		}	
		if(schrauben >= 0) {
	
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
	}	
}

function changeDichtungsgeometrieKreisFlaecheOptimiert(status,box) {
	var lk = parseFloatIn($('#auslegung_calculate_area_lochkreisdurchmesser-p5 input').val()); // Lochkreisdurchmesser
	var b1 = parseFloatIn($('#auslegung_calculate_area_stegbreitezwischen-p5 input').val()); // Stegbreite zwischen den Schraubenlöchern
	var ds = parseFloatIn($('#auslegung_calculate_area_schraubenlochdurchmesser-p5 input').val()); // Durchmesser Schraubenloch
	var b2 = parseFloatIn($('#auslegung_calculate_area_stegbreiteauge-p5 input').val()); // Stegbreite Auge ums Schraubenloch
	var n = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val()); // Anzahl Schraubenlöcher
	
	if(status == 'calculate' || status == 'submit') {
		var a1 = Math.PI * ((Math.pow((lk+b1),2)) - Math.pow(lk-b1,2)) / 4;
		
		var r = (ds/2) + b2; 
		var h = r - (b1/2);
		var alpha = 2 * Math.acos(1 - (h/r));
		
		var a2 = (Math.pow(r,2) / 2) * (alpha - Math.sin(alpha));

		var a3 = Math.pow(ds,2) * (Math.PI / 4);

		var a = a1 + n * 2 * a2 - n * a3;

		if(isImperial == 'false') {
			$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(a,0));
		} else {
			$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(a,3));
		}
	}

	if(status == 'submit') {
		if(isImperial == 'false') {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text(),0);
		} else {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text());
		}

		var innendurchmesser = (lk - b1);
		var aussendurchmesser = (lk + b1);

		if(isImperial == 'false') {
			var dichtungsbreite = innendurchmesser + ' x ' + aussendurchmesser  + ' ' + getUnit('mm');
		} else {
			var dichtungsbreite = parseFloatOut(innendurchmesser,3) + ' x ' + parseFloatOut(aussendurchmesser,3)  + ' ' + getUnit('mm');
		}

		var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);

		getAndSetVerpressteFlaeche(2, '', true, innendurchmesser, aussendurchmesser);
		
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
		$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
		$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				
		$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');

		if(zEnd > 0) {
			if(isImperial == 'false') {
				$('#auslegung_df_verpresste_flaeche').val(zEnd);		
			} else {
				
				$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(zEnd,3));		
			}					
		}	
		if(schrauben >= 0) {
	
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
	}
}

function changeDichtungsgeometrieRechteckFlaecheOptimiert(status,box) {
	var l1r = parseFloatIn($('#auslegung_calculate_area_schraubenabstand_lang-p6 input').val()); // Schraubenabstand lang
	var l2r = parseFloatIn($('#auslegung_calculate_area_schraubenabstand_kurz-p6 input').val()); // Schraubenabstand kurz
	var b1r = parseFloatIn($('#auslegung_calculate_area_stegbreitezwischen-p6 input').val()); // Stegbreite zwischen den Schraubenlöchern
	var dsr = parseFloatIn($('#auslegung_calculate_area_durchmesser_schraubenloch-p6 input').val()); // Durchmesser Schraubenloch
	var b2r = parseFloatIn($('#auslegung_calculate_area_stegbreiteauge-p6 input').val()); // Stegbreite Auge ums Schraubenloch
	var nr = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val()); // Anzahl Schraubenlöcher

	if(status == 'calculate' || status == "submit") {
		var a1 = ((l1r + b1r) * (l2r + b1r)) - ((l1r - b1r) * (l2r - b1r));

		var r = (dsr/2) + b2r;

		var h = r - (b1r/2);
		var alpha = 2 * Math.acos(1 - (h/r));
		
		var a2 = (Math.pow(r,2)/2) * (alpha - Math.sin(alpha));

		var a3 = Math.pow(dsr,2) * Math.PI / 4;

		var a = a1 + (nr * 2 * a2) - (nr * a3);

		if(isImperial == 'false') {
			$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(a,0));
		} else {
			$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(a,3));
		}

	}

	if(status == 'submit') {
		if(isImperial == 'false') {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text(),0);
		} else {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text());
		}

		var innendurchmesser = (l1r - b1r);
		var aussendurchmesser = (l1r + b1r);

		if(isImperial == 'false') {
			var dichtungsbreite = innendurchmesser + ' x ' + aussendurchmesser  + ' ' + getUnit('mm');
		} else {
			var dichtungsbreite = parseFloatOut(innendurchmesser,3) + ' x ' + parseFloatOut(aussendurchmesser,3)  + ' ' + getUnit('mm');
		}

		var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);

		getAndSetVerpressteFlaeche(2, '', true, innendurchmesser, aussendurchmesser);
		
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussendurchmesser);
		$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
		$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
		$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
				
		$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');

		if(zEnd > 0) {
			if(isImperial == 'false') {
				$('#auslegung_df_verpresste_flaeche').val(zEnd);		
			} else {
				
				$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(zEnd,3));		
			}					
		}	
		if(schrauben >= 0) {
	
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
	}
}

function changeDichtungsgeometrieRechteckFlaeche(status,box) {
	var aussendurchmesser_breite = parseFloatIn($('#auslegung_calculate_area_ring_aussen-width-p2 input').val());
	var aussendurchmesser_hoehe = parseFloatIn($('#auslegung_calculate_area_ring_aussen-height-p2 input').val());
	var innendurchmesser_breite = parseFloatIn($('#auslegung_calculate_area_ring_innen-width-p2 input').val());
	var innendurchmesser_hoehe = parseFloatIn($('#auslegung_calculate_area_ring_innen-height-p2 input').val());
	var schraubendurchmesser = parseFloatIn($('#auslegung_calculate_area_schrauben_durchmesser-p2 input').val());
	var schraubenanzahl = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val());
		
	if(status == 'calculate' || status == 'submit') {
		if(aussendurchmesser_hoehe >= innendurchmesser_hoehe || aussendurchmesser_hoehe == innendurchmesser_hoehe) {
			if(aussendurchmesser_breite >= innendurchmesser_breite || aussendurchmesser_breite == innendurchmesser_breite) {
				var z1 = aussendurchmesser_breite * aussendurchmesser_hoehe;
				var z2 = innendurchmesser_breite * innendurchmesser_hoehe;
				var z3 = z1 - z2;
				var z4 = 0;
				
				if(schraubenanzahl > 0 && schraubendurchmesser > 0) {
					z4 = (Math.pow((schraubendurchmesser/2),2) * Math.PI) * schraubenanzahl;
					z3 = z3 - z4;
				}

				if(z3 < 0 || (((aussendurchmesser_hoehe - innendurchmesser_hoehe) / 2) <= schraubendurchmesser) || (((aussendurchmesser_breite - innendurchmesser_breite) / 2) <= schraubendurchmesser)) {
					getDialog('Error',texteFromDB[162]);
				} else {
					$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(z3,2));
				}	
			} else {
				getDialog('Error',texteFromDB[163]);
				console.log('error1');
			}
		} else {			
			getDialog('Error',texteFromDB[164]);
			console.log('error2');
		}
	}
	
	if(status == 'submit') {

		if(isImperial == 'false') {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text(),0);
		} else {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text());
		}

		var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);

		if((aussendurchmesser_breite - innendurchmesser_breite) < (aussendurchmesser_hoehe - innendurchmesser_hoehe)) {
			
			if(isImperial == 'false') {
				var dichtungsbreite = innendurchmesser_breite + ' x ' + aussendurchmesser_breite + ' ' + getUnit('mm');
			} else {
				var dichtungsbreite = parseFloatOut(innendurchmesser_breite,4) + ' x ' + parseFloatOut(aussendurchmesser_breite,4)  + ' ' + getUnit('mm');
			}

			if(innendurchmesser_breite == 0 && innendurchmesser_hoehe == 0) {
				getAndSetVerpressteFlaeche(2, '', true, aussendurchmesser_hoehe, aussendurchmesser_breite);
			} else {
				getAndSetVerpressteFlaeche(2, '', true, innendurchmesser_breite, aussendurchmesser_breite);
			}
			
			
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser_breite);
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussendurchmesser_breite);
			
			$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);


			$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
			$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
			
			
			$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');				
		} else {			
			if(isImperial == 'false') {
				var dichtungsbreite = innendurchmesser_hoehe + ' x ' + aussendurchmesser_hoehe  + ' ' + getUnit('mm');
			} else {
				var dichtungsbreite = parseFloatOut(innendurchmesser_hoehe,3) + ' x ' + parseFloatOut(aussendurchmesser_hoehe,3)  + ' ' + getUnit('mm');
			}

			if(innendurchmesser_breite == 0 && innendurchmesser_hoehe == 0) {
				getAndSetVerpressteFlaeche(2, '', true, aussendurchmesser_breite, aussendurchmesser_hoehe);
			} else {
				getAndSetVerpressteFlaeche(2, '', true, innendurchmesser_hoehe, aussendurchmesser_hoehe);
			}

			if(innendurchmesser_hoehe == 0 || aussendurchmesser_hoehe == 0) {
				if(innendurchmesser_hoehe == 0) {
					$('#auslegung_verpresste_dichtungsbreite input.check-input').val(aussendurchmesser_hoehe);
				} else {
					$('#auslegung_verpresste_dichtungsbreite input.check-input').val(innendurchmesser_hoehe);
				}
			}
						
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser_hoehe);
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussendurchmesser_hoehe);

			$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
			$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
			$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
			
			
			$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');		

			changeDichtungsdicke('set');
		}
		
		if(zEnd > 0) {		
			if(isImperial == 'false') {
				$('#auslegung_df_verpresste_flaeche').val(zEnd);		
			} else {
				$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(zEnd,2));		
			}				
		}	
		if(schrauben >= 0) {
	
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
		
	}
}

function changeDichtungsgeometrieOvalFlaeche(status,box) {
	var innendurchmesser_breite = parseFloatIn($('#auslegung_calculate_area_ring_innen-width-p3 input').val());
	var innendurchmesser_hoehe = parseFloatIn($('#auslegung_calculate_area_ring_innen-height-p3 input').val());
	var aussendurchmesser_ring = parseFloatIn($('#auslegung_calculate_area_ring_innen-width-p3 input').val());
	
	var ringbreite = parseFloatIn($('#auslegung_calculate_area_ring_durchmesser-p3 input').val());
	var schraubenanzahl = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val());
	
	if(status == 'calculate' || status == 'submit') {
		if(innendurchmesser_breite >= innendurchmesser_hoehe) {
			var z1 = (innendurchmesser_breite/2) * (innendurchmesser_hoehe/2) * Math.PI;
			var z2 = ((innendurchmesser_breite/2)+ringbreite) * ((innendurchmesser_hoehe/2)+ringbreite) * Math.PI;
			var z3 = z2 - z1;
			
			$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(parseFloatOut(z3,2));
		} else {
			getDialog('Error',texteFromDB[165]);
		}
	}
	
	if(status == 'submit') {
		if(isImperial == 'false') {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text(),0);
		} else {
			var zEnd = parseFloatIn($('#auslegung_calculate_area_berechnete_flaeche .addValue').text());
		}

		var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);
		
		if(isImperial == 'false') {
			var dichtungsbreite = innendurchmesser_hoehe + ' x ' + (innendurchmesser_hoehe + (ringbreite*2))  + ' ' + getUnit('mm');
		} else {
			var dichtungsbreite = parseFloatOut(innendurchmesser_hoehe,3) + ' x ' + parseFloatOut((innendurchmesser_hoehe + (ringbreite*2)),3)  + ' ' + getUnit('mm');
		}


		getAndSetVerpressteFlaeche(2, '', true, innendurchmesser_hoehe, (innendurchmesser_hoehe + (ringbreite*2)));
		
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen',innendurchmesser_hoehe);
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',innendurchmesser_hoehe + (ringbreite*2));
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen-ring',aussendurchmesser_ring);
		$('#auslegung_verpresste_dichtungsbreite .addValue').text(dichtungsbreite);
		$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(dichtungsbreite);
		$('#auslegung_verpresste_dichtungsbreite .value-only').val(dichtungsbreite);
		
		
		$('#auslegung_breiten_dicken_verhaeltnis').removeClass('inactive');		

		if(zEnd > 0) {			
			if(isImperial == 'false') {
				$('#auslegung_df_verpresste_flaeche').val(zEnd);		
			} else {
				$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(zEnd,2));		
			}	
		}	
		if(schrauben >= 0) {			
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
	}
}

function changeDichtungsgeometrieKomplexeFlaeche(status,box) {
	var verpressteFlaeche = parseFloatIn($('#auslegung_calculate_area_verpresste_flaeche input').val());
	var eingeschlosseneFlaeche = parseFloatIn($('#auslegung_calculate_area_eingeschlossene_flaeche input').val());
	var schrauben = parseFloatIn($('#auslegung_calculate_area_anzahl_schrauben').val(),0);

	if(status == 'submit') {
				
		$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen-ring',eingeschlosseneFlaeche);
		$('#auslegung_verpresste_dichtungsbreite .addValue').text("");
		$('#auslegung_df_verpresste_dichtungsbreite_hidden').val("");
		
		if(isImperial == 'false') {
			$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(verpressteFlaeche,2));		
		} else {
			$('#auslegung_df_verpresste_flaeche').val(parseFloatOut(verpressteFlaeche,3));		
		}	
					
		if(schrauben >= 0) {			
			$('#auslegung_schrauben_anzahl').val(schrauben);
		}
	}
}

function verschluesseNormal() {
	var verschluesse = [];
	
	verschluesse[0] = [];
	verschluesse[0]['breite'] = 120;
	verschluesse[0]['hoehe'] = 80;
	verschluesse[0]['ring'] = 15;
	verschluesse[0]['lang'] = 'Handloch';
	verschluesse[0]['opt'] = false;
	
	verschluesse[1] = [];
	verschluesse[1]['breite'] = 122;
	verschluesse[1]['hoehe'] = 82;
	verschluesse[1]['ring'] = 13;
	verschluesse[1]['lang'] = 'Handloch';
	verschluesse[1]['opt'] = true;
	
	verschluesse[2] = [];
	verschluesse[2]['breite'] = 150;
	verschluesse[2]['hoehe'] = 100;
	verschluesse[2]['ring'] = 15;
	verschluesse[2]['lang'] = 'Handloch';
	verschluesse[2]['opt'] = false;
	
	verschluesse[3] = [];
	verschluesse[3]['breite'] = 152;
	verschluesse[3]['hoehe'] = 102;
	verschluesse[3]['ring'] = 13;
	verschluesse[3]['lang'] = 'Handloch';
	verschluesse[3]['opt'] = true;
	
	verschluesse[4] = [];
	verschluesse[4]['breite'] = 165;
	verschluesse[4]['hoehe'] = 115;
	verschluesse[4]['ring'] = 15;
	verschluesse[4]['lang'] = 'Handloch';
	verschluesse[4]['opt'] = false;
	
	verschluesse[5] = [];
	verschluesse[5]['breite'] = 167;
	verschluesse[5]['hoehe'] = 117;
	verschluesse[5]['ring'] = 13;
	verschluesse[5]['lang'] = 'Handloch';
	verschluesse[5]['opt'] = true;
	
	verschluesse[6] = [];
	verschluesse[6]['breite'] = 200;
	verschluesse[6]['hoehe'] = 150;
	verschluesse[6]['ring'] = 15;
	verschluesse[6]['lang'] = 'Kopfloch';
	verschluesse[6]['opt'] = false;
	
	verschluesse[7] = [];
	verschluesse[7]['breite'] = 202;
	verschluesse[7]['hoehe'] = 152;
	verschluesse[7]['ring'] = 13;
	verschluesse[7]['lang'] = 'Kopfloch';
	verschluesse[7]['opt'] = true;
	
	verschluesse[8] = [];
	verschluesse[8]['breite'] = 320;
	verschluesse[8]['hoehe'] = 220;
	verschluesse[8]['ring'] = 25;
	verschluesse[8]['lang'] = 'Mannloch';
	verschluesse[8]['opt'] = false;
	
	verschluesse[9] = [];
	verschluesse[9]['breite'] = 322;
	verschluesse[9]['hoehe'] = 222;
	verschluesse[9]['ring'] = 20;
	verschluesse[9]['lang'] = 'Mannloch';
	verschluesse[9]['opt'] = false;
	
	verschluesse[10] = [];
	verschluesse[10]['breite'] = 400;
	verschluesse[10]['hoehe'] = 300;
	verschluesse[10]['ring'] = 25;
	verschluesse[10]['lang'] = 'Mannloch';
	verschluesse[10]['opt'] = false;
	
	verschluesse[11] = [];
	verschluesse[11]['breite'] = 402;
	verschluesse[11]['hoehe'] = 302;
	verschluesse[11]['ring'] = 20;
	verschluesse[11]['lang'] = 'Mannloch';
	verschluesse[11]['opt'] = false;
	
	verschluesse[12] = [];
	verschluesse[12]['breite'] = 420;
	verschluesse[12]['hoehe'] = 320;
	verschluesse[12]['ring'] = 25;
	verschluesse[12]['lang'] = 'Mannloch';
	verschluesse[12]['opt'] = false;
	
	verschluesse[13] = [];
	verschluesse[13]['breite'] = 422;
	verschluesse[13]['hoehe'] = 322;
	verschluesse[13]['ring'] = 20;
	verschluesse[13]['lang'] = 'Mannloch';
	verschluesse[13]['opt'] = false;

	return verschluesse;
}

function verschluesseImperial() {
	var verschluesse = [];
	
	verschluesse[0] = [];
	verschluesse[0]['breite'] = 4.72;
	verschluesse[0]['hoehe'] = 3.15;
	verschluesse[0]['ring'] = 0.59;
	verschluesse[0]['lang'] = 'Handloch';
	verschluesse[0]['opt'] = false;
	
	verschluesse[1] = [];
	verschluesse[1]['breite'] = 4.80;
	verschluesse[1]['hoehe'] = 3.23;
	verschluesse[1]['ring'] = 0.51;
	verschluesse[1]['lang'] = 'Handloch';
	verschluesse[1]['opt'] = true;
	
	verschluesse[2] = [];
	verschluesse[2]['breite'] = 5.91;
	verschluesse[2]['hoehe'] = 3.94;
	verschluesse[2]['ring'] = 0.59;
	verschluesse[2]['lang'] = 'Handloch';
	verschluesse[2]['opt'] = false;
	
	verschluesse[3] = [];
	verschluesse[3]['breite'] = 5.98;
	verschluesse[3]['hoehe'] = 4.02;
	verschluesse[3]['ring'] = 0.51;
	verschluesse[3]['lang'] = 'Handloch';
	verschluesse[3]['opt'] = true;
	
	verschluesse[4] = [];
	verschluesse[4]['breite'] = 6.50;
	verschluesse[4]['hoehe'] = 4.53;
	verschluesse[4]['ring'] = 0.59;
	verschluesse[4]['lang'] = 'Handloch';
	verschluesse[4]['opt'] = false;
	
	verschluesse[5] = [];
	verschluesse[5]['breite'] = 6.58;
	verschluesse[5]['hoehe'] = 4.61;
	verschluesse[5]['ring'] = 0.51;
	verschluesse[5]['lang'] = 'Handloch';
	verschluesse[5]['opt'] = true;
	
	verschluesse[6] = [];
	verschluesse[6]['breite'] = 7.87;
	verschluesse[6]['hoehe'] = 5.91;
	verschluesse[6]['ring'] = 0.59;
	verschluesse[6]['lang'] = 'Kopfloch';
	verschluesse[6]['opt'] = false;
	
	verschluesse[7] = [];
	verschluesse[7]['breite'] = 7.95;
	verschluesse[7]['hoehe'] = 5.98;
	verschluesse[7]['ring'] = 0.51;
	verschluesse[7]['lang'] = 'Kopfloch';
	verschluesse[7]['opt'] = true;
	
	verschluesse[8] = [];
	verschluesse[8]['breite'] = 12.60;
	verschluesse[8]['hoehe'] = 8.66;
	verschluesse[8]['ring'] = 0.98;
	verschluesse[8]['lang'] = 'Mannloch';
	verschluesse[8]['opt'] = false;
	
	verschluesse[9] = [];
	verschluesse[9]['breite'] = 12.68;
	verschluesse[9]['hoehe'] = 8.74;
	verschluesse[9]['ring'] = 0.79;
	verschluesse[9]['lang'] = 'Mannloch';
	verschluesse[9]['opt'] = false;
	
	verschluesse[10] = [];
	verschluesse[10]['breite'] = 15.75;
	verschluesse[10]['hoehe'] = 11.81;
	verschluesse[10]['ring'] = 0.98;
	verschluesse[10]['lang'] = 'Mannloch';
	verschluesse[10]['opt'] = false;
	
	verschluesse[11] = [];
	verschluesse[11]['breite'] = 15.83;
	verschluesse[11]['hoehe'] = 11.89;
	verschluesse[11]['ring'] = 0.79;
	verschluesse[11]['lang'] = 'Mannloch';
	verschluesse[11]['opt'] = false;
	
	verschluesse[12] = [];
	verschluesse[12]['breite'] = 16,54;
	verschluesse[12]['hoehe'] = 12,60;
	verschluesse[12]['ring'] = 0.98;
	verschluesse[12]['lang'] = 'Mannloch';
	verschluesse[12]['opt'] = false;
	
	verschluesse[13] = [];
	verschluesse[13]['breite'] = 16,61;
	verschluesse[13]['hoehe'] = 12,68;
	verschluesse[13]['ring'] = 0.79;
	verschluesse[13]['lang'] = 'Mannloch';
	verschluesse[13]['opt'] = false;

	return verschluesse;
}

function createOvaleVerschluesse() {
	
	if(isImperial == 'false') {
		var verschluesse = verschluesseNormal();
	} else {
		var verschluesse = verschluesseImperial();
	}
	
	var output = '<option value=""></option>';
	
	$.each(verschluesse,function(key, value) {
		
		if(loadDataObj && loadDataObj['ungenormt_3_verschluesse'] != '' && loadDataObj['ungenormt_3_verschluesse'] == key) {
			if(value.opt == true) {
				output += '<option selected="selected" value="' + key + '" data-breite="' + value.breite + '" data-hoehe="' + value.hoehe + '" data-ring="' + value.ring + '">' + value.breite + ' x ' + value.hoehe + ' x ' + value.ring + ' ' + getTranslation(value.lang) + ' opt.</option>)';
			} else {
				output += '<option selected="selected" value="' + key + '" data-breite="' + value.breite + '" data-hoehe="' + value.hoehe + '" data-ring="' + value.ring + '">' + value.breite + ' x ' + value.hoehe + ' x ' + value.ring + ' ' + getTranslation(value.lang) + '</option>)';
			}
			
			//loadDataObj['ungenormt_3_verschluesse'] = '';
		} else {			
			if(value.opt == true) {
				output += '<option value="' + key + '" data-breite="' + value.breite + '" data-hoehe="' + value.hoehe + '" data-ring="' + value.ring + '">' + value.breite + ' x ' + value.hoehe + ' x ' + value.ring + ' ' + getTranslation(value.lang) + ' opt.</option>)';
			} else {
				output += '<option value="' + key + '" data-breite="' + value.breite + '" data-hoehe="' + value.hoehe + '" data-ring="' + value.ring + '">' + value.breite + ' x ' + value.hoehe + ' x ' + value.ring + ' ' + getTranslation(value.lang) + '</option>)';
			}			
		}
		
	});
	
	$('#auslegung_calculate_area_verschluesse select').empty().append(output);	
	
}

function changeOvaleVerschluesse() {
	$('#auslegung_calculate_area_verschluesse select').change(function() {
		if($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-breite')) {
			$('#auslegung_calculate_area_ring_innen-width-p3 input').val($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-breite'));
		} else {
			$('#auslegung_calculate_area_ring_innen-width-p3 input').val(0);
		}
		
		if($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-hoehe')) {
			$('#auslegung_calculate_area_ring_innen-height-p3 input').val($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-hoehe'));
		} else {
			$('#auslegung_calculate_area_ring_innen-height-p3 input').val(0);
		}
		
		if($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-ring')) {
			$('#auslegung_calculate_area_ring_durchmesser-p3 input').val($('#auslegung_calculate_area_verschluesse select option:selected').attr('data-ring'));
		} else {
			$('#auslegung_calculate_area_ring_durchmesser-p3 input').val(0);
		}
	});
}

function getDataFromSchrauben(getschraubendataLink, flag) {	
	
	var schraubenart = parseFloatIn($('#auslegung_schrauben_art select').val());
	
	if($('#auslegung-schrauben-text').hasClass('inactive') == false) {
		if(schraubenart != 3) {
			var schraubengroesse = $('#auslegung-schrauben-text').val();
			schraubengroesse = parseFloatIn(schraubengroesse.replace('M',''));
		} else {
			var schraubengroesse = $('#auslegung-schrauben-text').val();
			schraubengroesse = schraubengroesse.replace(/"/g, "");
		}
	} else {
		if(schraubenart != 3) {
			var schraubengroesse = $('#auslegung-schrauben-select').val();
			schraubengroesse = parseFloatIn(schraubengroesse.replace('M',''));
		} else {
			var schraubengroesse = $('#auslegung-schrauben-select').val();
			schraubengroesse = schraubengroesse.replace(/"/g, "");
		}
	}
	
	$.ajax({
		url: getschraubendataLink,
		type: 'POST',
		data: {getDataFromSchrauben: true, schraubenArt: schraubenart , schraubenGroesse: schraubengroesse},
	}).done(function(data_load) {
		var data = JSON.parse(data_load);
		if(data != 'no data') {
			var output = {};
			
			$.each(data,function(key,value) {
				output = {
					sru_Abm_exakt: value.sru_Abm_exakt,
					sru_Steigung: value.sru_Steigung
				};
			});
			
			calcAuslegung(output, flag);
		}

		getSchraubenlaenge();
		
	}).fail(function() {
		console.log('Fehler');
		return false;
	});
}

function getSchraubenlaenge() {
	var flansch_nach = $('#auslegung_df_flansch_nach select').val();	
	
	if(flansch_nach == 'fest1') {

		var dichtung_nach = $('#auslegung_df_dichtung_nach select').val();
		var korrekturfaktor = 5;
	
		if(dichtung_nach == 1) {
			korrekturfaktor = 2;
		}

		var c2 = parseInt($('#auslegung_df_groessedn select option:selected').attr('data-c2'));
		var durchmesserBerechnung = parseInt($('#auslegung_df_groessedn select option:selected').attr('data-durchmesser-berechnung'));

		if(c2 > 0 && durchmesserBerechnung > 0) {
			var schraubenlaenge = Math.ceil((2 * c2 + korrekturfaktor + 6 + 1.1 * durchmesserBerechnung) / 5) * 5;
			$('#auslegung_schrauben_laenge').text(schraubenlaenge + ' mm (T11)');
			$('#auslegung-schrauben-laenge-text').val(schraubenlaenge + ' mm (T11)');
			$('#auslegung_schrauben_laenge').css('display','inline-block');

		} else {
			$('#auslegung_schrauben_laenge').text('');
			$('#auslegung-schrauben-laenge-text').val('');
			$('#auslegung_schrauben_laenge').css('display','none');
		}
	} else  {
		$('#auslegung_schrauben_laenge').css('display','none');
	}

	
}


function calcAuslegung(data, flag) {
	var dSchrSteigg = parseFloatIn(data.sru_Steigung);
	var dSchrNenndurchmesser = parseFloatIn(data.sru_Abm_exakt);
	
	var iSchrAnz = parseFloatIn($('#auslegung_schrauben_anzahl').val());
	
	var dH = Math.sqrt(3) * 0.5 * dSchrSteigg;
	var dd2 = dSchrNenndurchmesser - (0.75 * dH);
	var dd3 = dd2 - ((4 * dH) / 6);

	if($('#auslegung_schrauben_art select').val() == 2) {
		dd3 = dd3 * 0.9;
	}

	var dA0 = 0.25 * Math.PI * Math.pow((0.5 * (dd2 + dd3)),2);
	var dd0 = Math.sqrt((dA0 * 4) / Math.PI);
	
	var iWerkstStreckgr = parseFloatIn($('#auslegung_schrauben_werkstoff select option:selected').attr('data-rp'));
	var dReibbeiwert_G = parseFloatIn($('#auslegung_schrauben_reibbeiwert_one select option:selected').val());
	var dReibbeiwert_K = parseFloatIn($('#auslegung_schrauben_reibbeiwert_two select option:selected').val());

	var dSchrKraftZul = 0;
	
	switch(flag) {
		case 1: // Streckgrenzausnutzung eingabe		
			
			var dDFlaeche = showValueFormat('in2','mm2',parseFloatIn($('#auslegung_df_verpresste_flaeche').val()));	
			var dRp02_proz = parseFloatIn($('#auslegung_auslegung_streckgrenzausnutzung').val());

			$('#auslegung_auslegung_streckgrenzausnutzung').attr('data-val',dRp02_proz);
			
			if(dDFlaeche >= 0 && dRp02_proz >= 0) {
				dSchrKraftZul = (dA0 * dRp02_proz * 0.01 * iWerkstStreckgr) / (Math.sqrt(1 + 3 * Math.pow((1.5 * (dd2 / dd0) * (dSchrSteigg / (Math.PI * dd2) + 1.155 * dReibbeiwert_G)),2)));
				dMA = 0.001 * dSchrKraftZul * (0.1592 * dSchrSteigg + 0.5775 * dd2 * dReibbeiwert_G + 0.5 * dSchrNenndurchmesser * 1.3 * dReibbeiwert_K);

				dSigmaMontage = (dSchrKraftZul * iSchrAnz) / dDFlaeche;

				dSigmaMontage = showValueFormat('Nmm2','psi',dSigmaMontage); 

				if(isNaN(parseFloatIn(dMA)) == false) {					
					if(isImperial == 'false') {
						if(parseFloatIn(dMA) < 30) {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(dMA,1)); 
						} else {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(dMA,0));
						}
					} else {
						if(parseFloatOut(showValueFormat('Nm','lbfft',dMA)) < 30) {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(showValueFormat('Nm','lbfft',dMA),1));
						} else {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(showValueFormat('Nm','lbfft',dMA),0));
						}
					}				
				} else {
					$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut('0',0));
				}
				
				if(isNaN(parseFloatIn(dSigmaMontage)) == false) {
					if(isImperial == 'false') {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut(dSigmaMontage,2));
					} else {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut(dSigmaMontage,0));
					}
					
				} else {
					if(isImperial == 'false') {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut('0',2));
					} else {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut('0',0));
					}
					
				}
			}			
			
			break;
		case 2: // Anziehdrehmoment eingabe
			
			var dDFlaeche = showValueFormat('in2','mm2',parseFloatIn($('#auslegung_df_verpresste_flaeche').val()));	
			var dMA = showValueFormat('lbfft','Nm',parseFloatIn($('#auslegung_auslegung_anziehdrehmoment').val()));
			
			if(dDFlaeche >= 0 && dMA >= 0) {
				dSchrKraftZul = (dMA * 1000.0) / (0.1592 * dSchrSteigg + 0.5775 * dd2 * dReibbeiwert_G + 0.5 * dSchrNenndurchmesser * 1.3 * dReibbeiwert_K);
							
				dRp02_proz = 100.0 * ((dSchrKraftZul) * (Math.sqrt(1 + 3 * Math.pow((1.5 * (dd2 / dd0) * (dSchrSteigg / (Math.PI * dd2) + 1.155 * dReibbeiwert_G)),2)))) / (dA0 * iWerkstStreckgr);

				dSigmaMontage = (dSchrKraftZul * iSchrAnz) / dDFlaeche;

				dSigmaMontage = showValueFormat('Nmm2','psi',dSigmaMontage);
				
				if(parseFloatIn(dRp02_proz,0) > 90) {
					getDialog('Error',meldungenFromDB[5]);
				}
				
				if(isNaN(parseFloatIn(dRp02_proz)) == false) {
					$('#auslegung_auslegung_streckgrenzausnutzung').attr('data-val',parseFloatOut(dRp02_proz,2));
					$('#auslegung_auslegung_streckgrenzausnutzung').val(parseFloatOut(dRp02_proz,0));
				} else {
					$('#auslegung_auslegung_streckgrenzausnutzung').val(parseFloatOut('0',2));
				}
				if(isNaN(parseFloatIn(dSigmaMontage)) == false) {
					if(isImperial == 'false') {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut(dSigmaMontage,2));
					} else {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut(dSigmaMontage,0));
					}
					
				} else {
					if(isImperial == 'false') {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut('0',2));
					} else {
						$('#auslegung_auslegung_flaechenpressung_bei_montage').val(parseFloatOut('0',0));
					}
					
				}
			}			

			break;			
		case 3: // Flaechenpressung bei Montage eingabe
			
			var dDFlaeche = showValueFormat('in2','mm2',parseFloatIn($('#auslegung_df_verpresste_flaeche').val()));	
			var dSigmaMontage = parseFloatIn($('#auslegung_auslegung_flaechenpressung_bei_montage').val());
			dSigmaMontage = showValueFormat('psi','Nmm2',dSigmaMontage);
			
			if(dDFlaeche >= 0 && dSigmaMontage >= 0) {
				dSchrKraftZul = (dSigmaMontage * dDFlaeche) / iSchrAnz;
				
				dRp02_proz = 100.0 * (dSchrKraftZul * (Math.sqrt(1 + 3 * Math.pow((1.5 * (dd2 / dd0) * (dSchrSteigg / (Math.PI * dd2) + 1.155 * dReibbeiwert_G)),2)))) / (dA0 * iWerkstStreckgr);
				
				dMA = 0.001 * dSchrKraftZul * (0.1592 * dSchrSteigg + 0.5775 * dd2 * dReibbeiwert_G + 0.5 * dSchrNenndurchmesser * 1.3 * dReibbeiwert_K);
				
				/*
				if(parseFloatOut(dMA) < 40) {
					if(isImperial == 'false') {
						dMA = showValueFormat('Nm','lbfft',parseFloatOut(dMA,2));
					} else {
						dMA = showValueFormat('Nm','lbfft',parseFloatOut(dMA,1));
					}					
				} else {
					dMA = showValueFormat('Nm','lbfft',parseFloatOut(dMA,0));
				}*/
				

				if(parseFloatIn(dRp02_proz,0) > 90) {
					getDialog('Error',meldungenFromDB[5]);
				}

				if(isNaN(parseFloatIn(dMA)) == false) {					
					if(isImperial == 'false') {
						if(parseFloatIn(dMA) < 30) {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(dMA,1)); 
						} else {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(dMA,0));
						}
					} else {
						if(parseFloatOut(showValueFormat('Nm','lbfft',dMA)) < 30) {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(showValueFormat('Nm','lbfft',dMA),1));
						} else {
							$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut(showValueFormat('Nm','lbfft',dMA),0));
						}
					}				
				} else {
					$('#auslegung_auslegung_anziehdrehmoment').val(parseFloatOut('0',0));
				}
								
				if(isNaN(parseFloatIn(dRp02_proz)) == false) {
					$('#auslegung_auslegung_streckgrenzausnutzung').attr('data-val',parseFloatOut(dRp02_proz,2));
					$('#auslegung_auslegung_streckgrenzausnutzung').val(parseFloatOut(dRp02_proz,0));
				} else {
					$('#auslegung_auslegung_streckgrenzausnutzung').val(parseFloatOut('0',2));
				}				
			}
			
			break;
	}
	
	if(isNaN(dSchrKraftZul) == false) {
		$('#auslegung_schraubenkraft .addValue').attr('data-val',dSchrKraftZul);
	} else {
		$('#auslegung_schraubenkraft .addValue').attr('data-val',"0");
	}
	
	p_dSigmaBetrieb();
	
	dSchrKraftZul = parseFloatIn(dSchrKraftZul/1000,2);
	
	if(isNaN(dSchrKraftZul) == false) {
		if(isImperial == 'false') {
			$('#auslegung_schraubenkraft .addValue').text(dSchrKraftZul + ' kN');	
			$('#auslegung_schraubenkraft input').val(dSchrKraftZul + ' kN');
		} else {
			$('#auslegung_schraubenkraft .addValue').text(dSchrKraftZul + ' kN / ' + parseFloatOut(showValueFormat('kn','lbf',dSchrKraftZul),0) + ' lbf');	
			$('#auslegung_schraubenkraft input').val(dSchrKraftZul + ' kN / ' + parseFloatOut(showValueFormat('kn','lbf',dSchrKraftZul),0) + ' lbf');	
		}		
	} else {
		if(isImperial == 'false') {
			$('#auslegung_schraubenkraft .addValue').text("0" + ' kN');		
			$('#auslegung_schraubenkraft input').val("0" + ' kN');
		} else {
			$('#auslegung_schraubenkraft .addValue').text("0" + ' kN / 0 lbf');		
			$('#auslegung_schraubenkraft input').val("0" + ' kN / 0 lbf');
		}		
		
	}
	
	if(loadDataObj && loadDataObj['schraubenkraft'] != '') {
		$('#auslegung_schraubenkraft .addValue').text(loadDataObj['schraubenkraft']);
		$('#auslegung_schraubenkraft input').val(loadDataObj['schraubenkraft']);
		//loadDataObj['schraubenkraft'] = '';
	}
	
	if(loadDataObj && loadDataObj['streckgrenzausnutzung'] != '') {		
		$('#auslegung_auslegung_streckgrenzausnutzung').val(loadDataObj['streckgrenzausnutzung']);
		//loadDataObj['streckgrenzausnutzung'] = '';
	}
	
	if(loadDataObj && loadDataObj['anziehdrehmoment'] != '') {
		$('#auslegung_auslegung_anziehdrehmoment').val(loadDataObj['anziehdrehmoment']);
		//loadDataObj['anziehdrehmoment'] = '';
	}
	
	if(loadDataObj && loadDataObj['flaechenpressung_montage'] != '') {
		$('#auslegung_auslegung_flaechenpressung_bei_montage').val(loadDataObj['flaechenpressung_montage']);
		//loadDataObj['flaechenpressung_montage'] = '';
	}
	
	if(loadDataObj && loadDataObj['flaechenpressung_betriebsdruck'] != '') {
		$('#auslegung_auslegung_flaechenpr_betriebsdruck').val(loadDataObj['flaechenpressung_betriebsdruck']);
		//loadDataObj['flaechenpressung_betriebsdruck'] = '';
	}	

	if(loadDataObj && loadDataObj['moeglicher_pressungsbereich'] != '') {
		$('#auslegung_moeglicher_pressungsbereich .addValue').text(loadDataObj['moeglicher_pressungsbereich']);
		//loadDataObj['moeglicher_pressungsbereich'] = '';
		
		$('#auslegung_berechnen button').click();
	}	
	
	getAndBuildPDFOnDesktop(getpdfdataLink,dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr);
}

function changeStreckgrenzausnutzung() {	
	$('#auslegung_auslegung_streckgrenzausnutzung').change(function() {
		$('#auslegung_berechnen button').attr('disabled','disabled');
		//deactivateCalcButton();
		calcPressungsbereich();
		activeCalcButton();
		if(parseFloatIn($(this).val()) <= 90) {
			getDataFromSchrauben(getschraubendataLink,1);
		} else {
			getDialog('Error',meldungenFromDB[5]);
		}
	});
}

function changeAnziehdrehmoment() {	
	$('#auslegung_auslegung_anziehdrehmoment').change(function() {
		$('#auslegung_berechnen button').attr('disabled','disabled');
		//deactivateCalcButton();	
		calcPressungsbereich();
		activeCalcButton();
		getDataFromSchrauben(getschraubendataLink,2);
	});
}

function changeFlaechenpressungBeiMontage() {	
	$('#auslegung_auslegung_flaechenpressung_bei_montage').change(function() {
		$('#auslegung_berechnen button').attr('disabled','disabled');
		//deactivateCalcButton();	
		calcPressungsbereich();
		activeCalcButton();
		getDataFromSchrauben(getschraubendataLink,3);
	});
}

function setAuslegungFlags() {
	$('#auslegung_auslegung_streckgrenzausnutzung').keydown(function(e) {		
		$('#auslegung_berechnen button').attr('data-flag','1');
	});

	$('#auslegung_auslegung_anziehdrehmoment').keydown(function(e) {		
		$('#auslegung_berechnen button').attr('data-flag','2');
	});

	$('#auslegung_auslegung_flaechenpressung_bei_montage').keydown(function(e) {		
		$('#auslegung_berechnen button').attr('data-flag','3');
	});
}

function changeAbmessung1Input() {
	$('#abmessung-1').change(function() {
		activeCalcButton();
		var anzahlFelder = parseFloat($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
		changeAbmessungFields(anzahlFelder, true);
	});	
}

function changeAbmessung2Input() {
	$('#abmessung-2').change(function() {
		var vergleich = parseFloat($(this).val());
		var aussen = parseFloat($('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz')); 

		if(vergleich < aussen) {
			activeCalcButton();
			var anzahlFelder = parseFloat($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
			changeAbmessungFields(anzahlFelder, true);
		} else {
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz',aussen);
			$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen',aussen);
			activeCalcButton();
			var anzahlFelder = parseFloat($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
			changeAbmessungFields(anzahlFelder, true);
		}
	
	});	
}

function changeAbmessung3Input() {
	$('#abmessung-3').change(function() {
		activeCalcButton();
		var anzahlFelder = parseFloat($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
		changeAbmessungFields(anzahlFelder, true);
	});	
}

function changeAbmessung4Input() {
	$('#abmessung-4').change(function() {
		activeCalcButton();
		var anzahlFelder = parseFloat($('#auslegung_df_groessedn select option:selected').attr('data-felder'));
		changeAbmessungFields(anzahlFelder, true);
	});	
}

function changeDichtungsdicke(param) {
	if(param == 'normal') {
		$('#auslegung_df_dichtungsdicke').change(function() {
			activeCalcButton();
			var dichtungsbreite = 0;
	
			if(isImperial == 'false') {
				verpressteDichtungsbreite = parseFloatIn($('#auslegung_verpresste_dichtungsbreite input.check-input').val(),1);
			} else {
				verpressteDichtungsbreite = parseFloatIn($('#auslegung_verpresste_dichtungsbreite input.check-input').val(),4);
			}
			
	
			dichtungsbreite = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
			$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(dichtungsbreite,2) + ':1');
			if(isImperial == 'false') {
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(dichtungsbreite,2));
			} else {
				$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(dichtungsbreite,6));
			}		
		});
	}else {
		var dichtungsbreite = 0;
	
		if(isImperial == 'false') {
			verpressteDichtungsbreite = parseFloatIn($('#auslegung_verpresste_dichtungsbreite input.check-input').val(),1);
		} else {
			verpressteDichtungsbreite = parseFloatIn($('#auslegung_verpresste_dichtungsbreite input.check-input').val(),4);
		}
			
	
		dichtungsbreite = verpressteDichtungsbreite / parseFloatIn($('#auslegung_df_dichtungsdicke').val(),2);
		$('#auslegung_breiten_dicken_verhaeltnis .addValue').text(parseFloatOut(dichtungsbreite,2) + ':1');
		if(isImperial == 'false') {
			$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(dichtungsbreite,2));
		} else {
			$('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite', parseFloatOut(dichtungsbreite,6));
		}		
	}
	
}

function getColumnQualitaet(column) {
	var spaltenArray = [];
	spaltenArray[40] = 'qua_SVU_bis_10_1';
	spaltenArray[41] = 'qua_SVU_bis_16_1';
	spaltenArray[42] = 'qua_SVU_bis_25_1';
	spaltenArray[43] = 'qua_SVU_ueber_25_1';
	spaltenArray[44] = 'qua_SVU_bis_10_15';
	spaltenArray[45] = 'qua_SVU_bis_16_15';
	spaltenArray[46] = 'qua_SVU_bis_25_15';
	spaltenArray[47] = 'qua_SVU_ueber_25_15';
	spaltenArray[48] = 'qua_SVU_bis_10_2';
	spaltenArray[49] = 'qua_SVU_bis_16_2';
	spaltenArray[50] = 'qua_SVU_bis_25_2';
	spaltenArray[51] = 'qua_SVU_ueber_25_2';
	spaltenArray[52] = 'qua_SVU_bis_10_3';
	spaltenArray[53] = 'qua_SVU_bis_16_3';
	spaltenArray[54] = 'qua_SVU_bis_25_3';
	spaltenArray[55] = 'qua_SVU_ueber_25_3';
	spaltenArray[56] = 'qua_SVO_5zu1';
	spaltenArray[57] = 'qua_SVO_10zu1';
	
	return spaltenArray[column];
}

function getSigmaVo(sigmavoLink) {

	var breitedicke = parseFloatIn($('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite'));

	var qid = $('#dichtung_qualitaeten select').val();
	
	if(qid ) {
		if(breitedicke != '' && breitedicke && breitedicke > 0) {
			$.ajax({
				url: sigmavoLink,
				type: 'POST',
				data: {getSigmaVo: true, qid: qid},
			}).done(function(data_load) {
				var data = JSON.parse(data_load);
				var qua_SVO_10zu1 = parseFloatIn(data.qua_SVO_10zu1);
				var qua_SVO_5zu1 = parseFloatIn(data.qua_SVO_5zu1);
				var qua_SVO_Korrektur_unter_2 = parseFloatIn(data.qua_SVO_Korrektur_unter_2);
				var qua_SVO_Korrektur_ueber_2 = parseFloatIn(data.qua_SVO_Korrektur_ueber_2);
				var qua_SVO_Korrektur_NutFeder = parseFloatIn(data.qua_SVO_Korrektur_NutFeder);
							
				var dSteigg = (qua_SVO_10zu1 - qua_SVO_5zu1) / (10 - 5);
				var dAddTerm = qua_SVO_5zu1 - (dSteigg * 5);

				var ungenormt = $('#auslegung_df_flansch_nach select').val();
				
				//var siBreiteZuDicke = parseFloatIn($('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite')); 
						
				var qual = $('#dichtung_qualitaeten select').val();
	
				if(qual == 13) {
					if(isImperial == 'false') {
						var siBreiteZuDicke = parseFloatIn($('#auslegung_verpresste_dichtungsbreite .vd').val())/2;
					} else {
						var siBreiteZuDicke = showValueFormat('in','mm',parseFloatIn($('#auslegung_verpresste_dichtungsbreite .vd').val())/2);						
					}	
				} else if(ungenormt == 72 && $('#auslegung_verpresste_dichtungsbreite .vd').val() != '') {
					//var siBreiteZuDicke = parseFloatIn($('#auslegung_verpresste_dichtungsbreite .vd').val());	
					var siBreiteZuDicke = parseFloatIn($('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite'));
					$('#auslegung_moeglicher_pressungsbereich').css('display','block');					
				} else {
					var siBreiteZuDicke = parseFloatIn($('#auslegung_breiten_dicken_verhaeltnis .addValue').attr('data-breite'));				
				}

				var dichtungsdicke = parseFloatIn($('#auslegung_df_dichtungsdicke').val());
				dichtungsdicke = showValueFormat('in','mm',dichtungsdicke);
								
				var p_dSigmaVo = (dSteigg * siBreiteZuDicke) + dAddTerm;
				
				var flanschform = parseInt($('#auslegung_df_flanschform select').val());
				
				if(dichtungsdicke < 2) {
					p_dSigmaVo = p_dSigmaVo * qua_SVO_Korrektur_unter_2;
				} else if(dichtungsdicke > 2) {
					p_dSigmaVo = p_dSigmaVo * qua_SVO_Korrektur_ueber_2;
				} 
				if(flanschform == 2) {
					p_dSigmaVo = p_dSigmaVo * qua_SVO_Korrektur_NutFeder;
				}

				getSigmaVu(sigmavuLink, p_dSigmaVo);
				
			}).fail(function() {
				console.log('Fehler');
				return false;
			});
		} 
	} else {
		$('#auslegung_moeglicher_pressungsbereich .addValue').text("");
		$('#auslegung_moeglicher_pressungsbereich input').val("");
		$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-min','');
		$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-max','');
	}
	
	
}

function getSigmaVu(sigmavuLink, p_dSigmaVo) {
	var to = p_dSigmaVo;
	var bOffsetQualiSpalten = 40;	//'Anzahl der Spalten *vor* 'qua_SVU_bis_10_1'
	if(isImperial == 'false') {
		var dichtungsdicke = parseFloatIn($('#auslegung_df_dichtungsdicke').val(),1);
	} else {	
		var dichtungsdicke = parseFloatIn($('#auslegung_df_dichtungsdicke').val(),4);
	}

	iBetrDruck = showValueFormat('in','mm',dichtungsdicke);
	
	var iBetrDruck = parseFloatIn($('#auslegung_auslegung_flaechenpr_betriebsdruck').val());
	
	iBetrDruck = showValueFormat('psi','bar',iBetrDruck);

	var iAktDruck = 0;
	var siDruckstufe = parseFloatIn($('#auslegung_df_druckstufe select').val());
	var iFeldIDStart = 0;
	var iFeldID = 0;
	var qid = $('#dichtung_qualitaeten select').val();

	if(isImperial == 'false') {
		if(dichtungsdicke > 3) {
			dichtungsdicke = 3;
		} else if(dichtungsdicke < 1) {
			dichtungsdicke = 1;
		}
	} else {
		dichtungsdicke = showValueFormat('in','mm',dichtungsdicke);

		if(dichtungsdicke > 3) {
			dichtungsdicke = 3;
		} else if(dichtungsdicke < 1) {
			dichtungsdicke = 1;
		}
	}

	if(iBetrDruck > 0) {
		iAktDruck = iBetrDruck;
	} else if(siDruckstufe > 0) {
		iAktDruck = siDruckstufe;
	} else {
		iAktDruck = 26;
	}

	switch(dichtungsdicke) {
		case 1:
			iFeldIDStart = bOffsetQualiSpalten;
			break;
		case 1.5:
			iFeldIDStart = parseInt(bOffsetQualiSpalten + 4);
			break;
		case 1.6:
			iFeldIDStart = parseInt(bOffsetQualiSpalten + 4);
			break;
		default: 
			iFeldIDStart = parseInt(bOffsetQualiSpalten + dichtungsdicke * 4);
	}
	
	if(iAktDruck <= 10) {
		iFeldID = iFeldIDStart;
	} else if(iAktDruck <= 16) {
		iFeldID = parseInt(iFeldIDStart + 1);
	} else if(iAktDruck <= 25) {
		iFeldID = parseInt(iFeldIDStart + 2);
	} else if(iAktDruck > 25) {
		iFeldID = parseInt(iFeldIDStart + 3);
	}
	
	var column = getColumnQualitaet(iFeldID);
	
	// 12
	// qua_SVU_bis_25_1
	// SELECT qua_SVU_bis_25_1 FROM `Qualitaeten` WHERE qua_Nr = 12
	// 10 * 145.0377

	if(column != '') {
		$.ajax({
			url: sigmavuLink,
			type: 'POST',
			data: {getSigmaVu: true, qid: qid, col: column},
		}).done(function(data_load) {
			var data = JSON.parse(data_load);
			var val = data.wert;
			
			var dsig = parseFloatOut(p_dSigmaVo,2);
			
			if(p_dSigmaVo > 500) {
				dsig = parseFloatOut(500,2);			
			}

			if(isImperial == 'false') {
				if($('#auslegung_df_flansch_nach select option:selected').val() == 72 && $('#calculate_arae_nav .nav-calc-area:checked').val() == 4) {
					$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',val),2) + ' ' + getTranslation('bis') + ' ?');		
					$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',val),2) + ' ' + getTranslation('bis') + ' ?');		
				} else {
					$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',val),2) + ' ' + getTranslation('bis') + ' ' + parseFloatOut(showValueFormat('Nmm2','psi',dsig),2) + ' ' + getUnit('nmm2'));		
					$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',val),2) + ' ' + getTranslation('bis') + ' ' + parseFloatOut(showValueFormat('Nmm2','psi',p_dSigmaVo),2) + ' ' + getUnit('nmm2'));			
				}				
			} else {
				if($('#auslegung_df_flansch_nach select option:selected').val() == 72 && $('#calculate_arae_nav .nav-calc-area:checked').val() == 4) {
					$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',val),0) + ' ' + getTranslation('bis') + ' ?');		
					$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',val),0) + ' ' + getTranslation('bis') + ' ?');			
				} else {
					$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',val),0) + ' ' + getTranslation('bis') + ' ' + parseFloatOut(showValueFormat('Nmm2','psi',dsig),0) + ' ' + getUnit('nmm2'));		
					$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',val),0) + ' ' + getTranslation('bis') + ' ' + parseFloatOut(showValueFormat('Nmm2','psi',p_dSigmaVo),0) + ' ' + getUnit('nmm2'));			
				}
				
			}

			$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-min',parseFloatOut(val,2));			
			$('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-max',parseFloatOut(p_dSigmaVo,2));
			
		}).fail(function() {
			console.log('Fehler');
			return false;
		});
	}
}

function calcPressungsbereich() {	
	getSigmaVo(sigmavoLink);
}

function clickOpenReport() {
	/*$('#auslegung_generate_pdf button').click(function() {
		$('#pdf-config-box').toggleClass('inactive');
	});*/
}

function saveDataButton() {		
	var saveArray = {};

	$('#saveProject').click(function(e) {
		
		e.preventDefault();
		e.stopImmediatePropagation();
		
		/* Dichtungsqualität */		 
		saveArray['medium']									= $('#dichtung_medium select').val();
		saveArray['e_einsatzbereich'] 						= $('#dichtung_einsatzbereich_checkbox').prop('checked');
		saveArray['temperatur_von']							= $('#dichtung_temperatur_von_input').val();
		saveArray['temperatur_bis'] 						= $('#dichtung_temperatur_bis_input').val();
		saveArray['betriebsdruck']							= $('#dichtung_betriebsdruck_input').val();
		saveArray['taluft']									= $('#dichtung_taluft_checkbox').prop('checked');
		saveArray['grades']									= $('#all-grades').prop('checked');
				
		saveArray['qualitaeten']							= $('#dichtung_qualitaeten select').val();
		
		/* Auslegung */
		saveArray['dichtung_nach']							= $('#auslegung_df_dichtung_nach select').val();
		saveArray['flansch_nach']							= $('#auslegung_df_flansch_nach select').val();
		saveArray['flanschform']							= $('#auslegung_df_flanschform select').val();
		saveArray['druckstufe']								= $('#auslegung_df_druckstufe select').val();
		saveArray['groessedn']								= $('#auslegung_df_groessedn select').val();
		saveArray['schraubenart']							= $('#auslegung_schrauben_art select').val();
		saveArray['anzahl']									= $('#auslegung_schrauben_anzahl').val();
		saveArray['groesse_1']								= $('#auslegung-schrauben-text').val();
		saveArray['groesse_2']								= $('#auslegung-schrauben-select').val();
		saveArray['werkstoff']								= $('#auslegung_schrauben_werkstoff select').val();
		saveArray['streckgrenze']							= $('#auslegung_streckgrenze .addValue').text();
		saveArray['schraubenkraft']							= $('#auslegung_schraubenkraft .addValue').text();
		saveArray['reibbeiwert_1']							= $('#auslegung_schrauben_reibbeiwert_one select').val();
		saveArray['reibbeiwert_2']							= $('#auslegung_schrauben_reibbeiwert_two select').val();
		saveArray['gewählte_qualitaet']						= $('#auslegung_gewaehlte_qualitaet .addValue').text();
		saveArray['abmessungen_1']							= $('#abmessung-1').val();
		saveArray['abmessungen_2']							= $('#abmessung-2').val();
		saveArray['abmessungen_3']							= $('#abmessung-3').val();
		saveArray['abmessungen_4']							= $('#abmessung-4').val();
		
		saveArray['abmessungen_value']						= $('#auslegung_verpresste_dichtungsbreite .addValue').text();
		saveArray['verpresste_flaeche']						= $('#auslegung_df_verpresste_flaeche').val();
		saveArray['verpresste_dichtungsbreite']				= $('#auslegung_verpresste_dichtungsbreite input.check-input').val();
		
		saveArray['dichtungsdicke']							= $('#auslegung_df_dichtungsdicke').val();
		saveArray['breite_dicke']							= $('#auslegung_breiten_dicken_verhaeltnis .addValue').text();
		saveArray['streckgrenzausnutzung']					= $('#auslegung_auslegung_streckgrenzausnutzung').val();
		saveArray['anziehdrehmoment']						= $('#auslegung_auslegung_anziehdrehmoment').val();
		saveArray['flaechenpressung_montage']				= $('#auslegung_auslegung_flaechenpressung_bei_montage').val();
		saveArray['moeglicher_pressungsbereich']			= $('#auslegung_moeglicher_pressungsbereich .addValue').text();
		saveArray['flaechenpressung_betriebsdruck']			= $('#auslegung_auslegung_flaechenpr_betriebsdruck').val();
		saveArray['flaechenpressung_betriebsdruck_value']	= $('#betr-druck').text();
		
		/* ungenormt */
		if($('#box_calculate_area').hasClass('inactive-panel') == true) {
			saveArray['ungenormt_active']					= false;
		} else {
			saveArray['ungenormt_active']					= true;
		}
		
		saveArray['ungenormt_checked']						= $("input[name='tx_novadisc_selector[novadisc][auslegung_calculate_area_nav][]']:checked").val();
		
		saveArray['ungenormt_schrauben']					= $('#auslegung_calculate_area_anzahl_schrauben').val();
		saveArray['ungenormt_flaeche']						= $('#auslegung_calculate_area_berechnete_flaeche .addValue').text();
		
		/* ungenormt Kreis */
		saveArray['ungenormt_1_schraubendurchmesser']		= $('#auslegung_calculate_area_schrauben_durchmesser-p1 input').val();
		saveArray['ungenormt_1_innendurchmesser']			= $('#auslegung_calculate_area_ring_innen-p1 input').val();
		saveArray['ungenormt_1_aussendurchmesser']			= $('#auslegung_calculate_area_ring_aussen-p1 input').val();
		
		/* optmierter Kreis */
		saveArray['ungenormt_5_lochkreisdurchmesser']		= $('#auslegung_calculate_area_lochkreisdurchmesser-p5 input').val();
		saveArray['ungenormt_5_stegbreitezwischen']			= $('#auslegung_calculate_area_stegbreitezwischen-p5 input').val();
		saveArray['ungenormt_5_schraubenlochdurchmesser']	= $('#auslegung_calculate_area_schraubenlochdurchmesser-p5 input').val();
		saveArray['ungenormt_5_stegbreiteauge']				= $('#auslegung_calculate_area_stegbreiteauge-p5 input').val();

		/* ungenormt Rechteck */
		saveArray['ungenormt_2_schraubendurchmesser']		= $('#auslegung_calculate_area_schrauben_durchmesser-p2 input').val();
		saveArray['ungenormt_2_aussendurchmesser-width']	= $('#auslegung_calculate_area_ring_aussen-width-p2 input').val();
		saveArray['ungenormt_2_aussendurchmesser-height']	= $('#auslegung_calculate_area_ring_aussen-height-p2 input').val();
		saveArray['ungenormt_2_innendurchmesser-width']		= $('#auslegung_calculate_area_ring_innen-width-p2 input').val();
		saveArray['ungenormt_2_innendurchmesser-height']	= $('#auslegung_calculate_area_ring_innen-height-p2 input').val();

		/* optmiertes Rechtech */
		saveArray['ungenormt_6_schraubenabstand_lang']		= $('#auslegung_calculate_area_schraubenabstand_lang-p6 input').val();
		saveArray['ungenormt_6_schraubenabstand_kurz']		= $('#auslegung_calculate_area_schraubenabstand_kurz-p6 input').val();
		saveArray['ungenormt_6_stegbreitezwischen']			= $('#auslegung_calculate_area_stegbreitezwischen-p6 input').val();
		saveArray['ungenormt_6_durchmesser_schraubenloch']	= $('#auslegung_calculate_area_durchmesser_schraubenloch-p6 input').val();
		saveArray['ungenormt_6_stegbreiteauge']				= $('#auslegung_calculate_area_stegbreiteauge-p6 input').val();

		/* ungenormt Oval */
		saveArray['ungenormt_3_innendurchmesser-width']		= $('#auslegung_calculate_area_ring_innen-width-p3 input').val();
		saveArray['ungenormt_3_innendurchmesser-height']	= $('#auslegung_calculate_area_ring_innen-height-p3 input').val();
		saveArray['ungenormt_3_ring']						= $('#auslegung_calculate_area_ring_durchmesser-p3 input').val();
		saveArray['ungenormt_3_verschluesse']				= $('#auslegung_calculate_area_verschluesse select').val();
		
		/* ungenormt komplex */
		saveArray['ungenormt_4_vflaeche']					= $('#auslegung_calculate_area_verpresste_flaeche input').val();
		saveArray['ungenormt_4_eflaeche']					= $('#auslegung_calculate_area_eingeschlossene_flaeche input').val();
		
		/* PDF */
		saveArray['firma_1']								= $('#pdf-firma .one').val();
		saveArray['firma_2']								= $('#pdf-firma .two').val();
		saveArray['bemerkung_1']							= $('#pdf-bemerkung .one').val();
		saveArray['bemerkung_2']							= $('#pdf-bemerkung .two').val();
		saveArray['bearbeiter']								= $('#pdf-bearbeiter input').val();
		
		/* Sprache */
		saveArray['language']								= $('#navigation-language li.active a').attr('data-lang');
		saveArray['land']									= $('#select-country select').val();
		saveArray['medialist']								= $('#select-medialist-language select').val();

		var json = JSON.stringify(saveArray); 
				
		var blob = new Blob([json], { type: 'application/json;charset=utf-8' });
		
		var heute = new Date();
		var year = heute.getFullYear();
		var month = heute.getMonth();
		var day = heute.getDate();
		
		var firma1 = $('#pdf-firma .one').val();
		var firma2 = $('#pdf-firma .two').val();
		
		var filename = 'novaDISC_' + year + '-' + month + '-' + day + '_' + firma1 + '_' + firma2 + '_save.json';
		
		saveAs(blob, filename);
	});
}

function loadDataButton() {
	$('#loadProject').on("click", function(e) {
				
		e.preventDefault();
		e.stopImmediatePropagation();
				
		getDialogLoadProject(getTranslation('loadfile'),'<input type="file" id="upload" accept=".json" />',this);
	});
}

function getDialog(titlen,textn) {
	if(dialogspam == 0) {
		var SplitText = titlen;
		var dialogn = $('<div></div>')
			.html(SplitText )
			.dialog ({
				title: titlen,
				modal: true,
				buttons: {
					Ok: function() {
						$( this ).dialog( "close" );
						dialogspam = 0;
					}
				},
				close: function(event, ui) {
					$(this).dialog('destroy').remove();
					dialogspam = 0;
				}
			});

		dialogn.dialog('open');

		dialogn.html(textn);
	}
}

function getDialogImperialSwitch(titlen,text) {
	var oktext = getTranslation('ok');
	var caneltext = getTranslation('cancel');
	
	var SplitText = titlen;
	var $dialog = $('<div></div>')
		.html(SplitText )
		.dialog ({
			title: titlen,
			close: function(event, ui) {
				$(this).dialog('destroy').remove();
			},
			buttons: [{
				text: oktext,
				click: function() {
					location.reload();
				}
			},{
				text: caneltext,
				click: function() {
					$(this).dialog('destroy').remove();
				}
			}]
		});
		

	$dialog.dialog('open');

	$dialog.html(text);
}

function processFile(e) {
    var file = e.target.result,
        results;
    if (file && file.length) {
        results = file.split("\n");
        loadAllParts(results[0]);
    }
}

function uploadFile() {
	var fileInput = $('#upload');
	
	if (!window.FileReader) {
		getDialog('Error','Your browser is not supported.');
	}
	var input = fileInput.get(0);
	
	// Create a reader object
	var reader = new FileReader();
	if (input.files.length) {
		var textFile = input.files[0];
		reader.readAsText(textFile);
		$(reader).on('load', processFile);
	} else {
		getDialog('Error','Please upload a file before continuing')
	} 
}

function getDialogLoadProject(titlen,text,target) {
	var oktext = getTranslation('ok');
	var caneltext = getTranslation('cancel');
	
	var SplitText = titlen;
	var $dialog = $('<div></div>')
		.html(SplitText )
		.dialog ({
			width: 400,
			title: titlen,
			close: function(event, ui) {
				$(this).dialog('destroy').remove();
			},
			buttons: [{
				text: oktext,
				click: function() {
					uploadFile();
					$(this).dialog('destroy').remove();					
				}
			},{
				text: caneltext,
				click: function() {
					$(this).dialog('destroy').remove();
				}
			}]
		});
		

	$dialog.dialog('open');

	$dialog.html(text);
}



function loadAllParts(json) {
	
	$('#programmVersion .addText').text(pVersion);
	$('#programmVersion .addTextInput').val(pVersion);

	if(json != null) {
		try{
			loadDataObj = $.parseJSON(json);
		}catch(err){
			getDialog('Error','Wrong file format.');
		}		
	}	

	createTabs();		
	enableQualitaetOptionsByClick();		
	getMediumBySearch();		
	getAndSetLanguageFromCookie(getlanguageLink);
	getTexte();
	getAndBuildReibbeiwertSelect();				
	changeEvents();
	clickCalculate();
	setDichtungsdicke();		
	
	
	if(loadDataObj && loadDataObj['flansch_nach'] != '') {
		$('#auslegung_df_flansch_nach select').val(loadDataObj['flansch_nach']);
		$('#auslegung_df_flansch_nach select').trigger('change');
	}
	submitUngenormt();


	changeStreckgrenzausnutzung();
	changeAnziehdrehmoment();
	changeFlaechenpressungBeiMontage();
	setAuslegungFlags();
	clickOpenReport();		
	saveDataButton();
	loadDataButton();
	clickSubmitButtons();
	//clickLanguageSelect();
	checkUngenormtGrößeAnzahlSchrauben();
	
	
	if(loadDataObj && loadDataObj['e_einsatzbereich'] == true && loadDataObj['e_einsatzbereich'] != '') {
		$('#dichtung_einsatzbereich_checkbox').prop('checked',true);
		//loadDataObj['e_einsatzbereich'] = '';
	}
	
	if(loadDataObj && loadDataObj['taluft'] == true && loadDataObj['taluft'] != '') {
		$('#dichtung_taluft_checkbox').prop('checked',true);
		//loadDataObj['taluft'] = '';
	}
	
	if(loadDataObj && loadDataObj['grades'] == true && loadDataObj['grades'] != '') {
		$('#all-grades').prop('checked',true);
		//loadDataObj['grades'] = '';
	}
	
	if(loadDataObj && loadDataObj['temperatur_von'] != '') {
		$('#dichtung_temperatur_von_input').val(loadDataObj['temperatur_von']);
		//loadDataObj['temperatur_von'] = '';
	}
	
	if(loadDataObj && loadDataObj['temperatur_bis'] != '') {
		$('#dichtung_temperatur_bis_input').val(loadDataObj['temperatur_bis']);
		//loadDataObj['temperatur_bis'] = '';
	}
	
	if(loadDataObj && loadDataObj['betriebsdruck'] != '') {
		$('#dichtung_betriebsdruck_input').val(loadDataObj['betriebsdruck']);
		//loadDataObj['betriebsdruck'] = '';
	}
	
	if(loadDataObj && loadDataObj['anzahl'] != '') {
		$('#auslegung_schrauben_anzahl').val(loadDataObj['anzahl']);
		//loadDataObj['anzahl'] = '';
	}
	
	if(loadDataObj && loadDataObj['groesse_1'] != '') {
		$('#auslegung-schrauben-text').val(loadDataObj['groesse_1']);
		//loadDataObj['groesse_1'] = '';
	}
	
	/* ungenormt */
	if(loadDataObj && loadDataObj['ungenormt_checked'] > 0) {
		$('#calculate-area-nav-p' + loadDataObj['ungenormt_checked']).attr('checked',true).trigger('change');
		//loadDataObj['ungenormt_checked'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_active'] == true) {
		//$('#box_calculate_area').removeClass('inactive-panel');
		//loadDataObj['ungenormt_active'] = '';
		changeToUngenormtChangeLayout();
		
		if(loadDataObj && loadDataObj['verpresste_flaeche'] != '') {
			$('#auslegung_df_verpresste_flaeche').val(loadDataObj['verpresste_flaeche']);
			//loadDataObj['verpresste_flaeche'] = '';
		}
		
		if(loadDataObj && loadDataObj['verpresste_dichtungsbreite'] != '') {
			$('#auslegung_verpresste_dichtungsbreite input.check-input').val(loadDataObj['verpresste_dichtungsbreite']);			
			//loadDataObj['verpresste_dichtungsbreite'] = '';
		}
		
		if(loadDataObj && loadDataObj['abmessungen_value'] != '') {
			$('#auslegung_verpresste_dichtungsbreite .addValue').text(loadDataObj['abmessungen_value']);
			$('#auslegung_df_verpresste_dichtungsbreite_hidden').val(loadDataObj['abmessungen_value']);			
			//loadDataObj['abmessungen_value'] = '';
		}
	}
		
	if(loadDataObj && loadDataObj['ungenormt_schrauben'] != '') {
		$('#auslegung_calculate_area_anzahl_schrauben').val(loadDataObj['ungenormt_schrauben']);
		//loadDataObj['ungenormt_schrauben'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_flaeche'] != '') {
		$('#auslegung_calculate_area_berechnete_flaeche .addValue').text(loadDataObj['ungenormt_flaeche']);
		//loadDataObj['ungenormt_flaeche'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_1_schraubendurchmesser'] != '') {
		$('#auslegung_calculate_area_schrauben_durchmesser-p1 input').val(loadDataObj['ungenormt_1_schraubendurchmesser']);
		//loadDataObj['ungenormt_1_schraubendurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_1_innendurchmesser'] != '') {
		$('#auslegung_calculate_area_ring_innen-p1 input').val(loadDataObj['ungenormt_1_innendurchmesser']);
		//loadDataObj['ungenormt_1_innendurchmesser'] = '';
	}

	if(loadDataObj && loadDataObj['ungenormt_1_aussendurchmesser'] != '') {
		$('#auslegung_calculate_area_ring_aussen-p1 input').val(loadDataObj['ungenormt_1_aussendurchmesser']);
		//loadDataObj['ungenormt_1_aussendurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_2_schraubendurchmesser'] != '') {
		$('#auslegung_calculate_area_schrauben_durchmesser-p2 input').val(loadDataObj['ungenormt_2_schraubendurchmesser']);
		//loadDataObj['ungenormt_2_schraubendurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_2_aussendurchmesser-width'] != '') {
		$('#auslegung_calculate_area_ring_aussen-width-p2 input').val(loadDataObj['ungenormt_2_aussendurchmesser-width']);
		//loadDataObj['ungenormt_2_aussendurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_2_aussendurchmesser-height'] != '') {
		$('#auslegung_calculate_area_ring_aussen-height-p2 input').val(loadDataObj['ungenormt_2_aussendurchmesser-height']);
		//loadDataObj['ungenormt_2_aussendurchmesser-height'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_2_innendurchmesser-width'] != '') {
		$('#auslegung_calculate_area_ring_innen-width-p2 input').val(loadDataObj['ungenormt_2_innendurchmesser-width']);
		//loadDataObj['ungenormt_2_innendurchmesser-width'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_2_innendurchmesser-height'] != '') {
		$('#auslegung_calculate_area_ring_innen-height-p2 input').val(loadDataObj['ungenormt_2_innendurchmesser-height']);
		//loadDataObj['ungenormt_2_innendurchmesser-height'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_5_lochkreisdurchmesser'] != '') {
		$('#auslegung_calculate_area_lochkreisdurchmesser-p5 input').val(loadDataObj['ungenormt_5_lochkreisdurchmesser']);
		//loadDataObj['ungenormt_5_lochkreisdurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_5_stegbreitezwischen'] != '') {
		$('#auslegung_calculate_area_stegbreitezwischen-p5 input').val(loadDataObj['ungenormt_5_stegbreitezwischen']);
		//loadDataObj['ungenormt_5_stegbreitezwischen'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_5_schraubenlochdurchmesser'] != '') {
		$('#auslegung_calculate_area_schraubenlochdurchmesser-p5 input').val(loadDataObj['ungenormt_5_schraubenlochdurchmesser']);
		//loadDataObj['ungenormt_5_schraubenlochdurchmesser'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_5_stegbreiteauge'] != '') {
		$('#auslegung_calculate_area_stegbreiteauge-p5 input').val(loadDataObj['ungenormt_5_stegbreiteauge']);
		//loadDataObj['ungenormt_5_stegbreiteauge'] = '';
	}

	if(loadDataObj && loadDataObj['ungenormt_6_schraubenabstand_lang'] != '') {
		$('#auslegung_calculate_area_schraubenabstand_lang-p6 input').val(loadDataObj['ungenormt_6_schraubenabstand_lang']);
		//loadDataObj['ungenormt_6_schraubenabstand_lang'] = '';
	}
	if(loadDataObj && loadDataObj['ungenormt_6_schraubenabstand_kurz'] != '') {
		$('#auslegung_calculate_area_schraubenabstand_kurz-p6 input').val(loadDataObj['ungenormt_6_schraubenabstand_kurz']);
		//loadDataObj['ungenormt_6_schraubenabstand_kurz'] = '';
	}
	if(loadDataObj && loadDataObj['ungenormt_6_stegbreitezwischen'] != '') {
		$('#auslegung_calculate_area_stegbreitezwischen-p6 input').val(loadDataObj['ungenormt_6_stegbreitezwischen']);
		//loadDataObj['ungenormt_6_stegbreitezwischen'] = '';
	}
	if(loadDataObj && loadDataObj['ungenormt_6_durchmesser_schraubenloch'] != '') {
		$('#auslegung_calculate_area_durchmesser_schraubenloch-p6 input').val(loadDataObj['ungenormt_6_durchmesser_schraubenloch']);
		//loadDataObj['ungenormt_6_durchmesser_schraubenloch'] = '';
	}
	if(loadDataObj && loadDataObj['ungenormt_6_stegbreiteauge'] != '') {
		$('#auslegung_calculate_area_stegbreiteauge-p6 input').val(loadDataObj['ungenormt_6_stegbreiteauge']);
		//loadDataObj['ungenormt_6_stegbreiteauge'] = '';
	}

	if(loadDataObj && loadDataObj['ungenormt_3_innendurchmesser-width'] != '') {
		$('#auslegung_calculate_area_ring_innen-width-p3 input').val(loadDataObj['ungenormt_3_innendurchmesser-width']);
		//loadDataObj['ungenormt_3_innendurchmesser-width'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_3_innendurchmesser-height'] != '') {
		$('#auslegung_calculate_area_ring_innen-height-p3 input').val(loadDataObj['ungenormt_3_innendurchmesser-height']);
		//loadDataObj['ungenormt_3_innendurchmesser-height'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_3_ring'] != '') {
		$('#auslegung_calculate_area_ring_durchmesser-p3 input').val(loadDataObj['ungenormt_3_ring']);
		//loadDataObj['ungenormt_3_ring'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_4_vflaeche'] != '') {
		$('#auslegung_calculate_area_verpresste_flaeche input').val(loadDataObj['ungenormt_4_vflaeche']);
		//loadDataObj['ungenormt_4_vflaeche'] = '';
	}
	
	if(loadDataObj && loadDataObj['ungenormt_4_eflaeche'] != '') {
		$('#auslegung_calculate_area_eingeschlossene_flaeche input').val(loadDataObj['ungenormt_4_eflaeche']);
		//loadDataObj['ungenormt_4_eflaeche'] = '';
	}
	
	if(loadDataObj && loadDataObj['flaechenpressung_betriebsdruck_value'] != '') {
		$('#betr-druck').text(loadDataObj['flaechenpressung_betriebsdruck_value']);
		//loadDataObj['flaechenpressung_betriebsdruck_value'] = '';
	}


	if(loadDataObj && loadDataObj['firma_1'] != '') {
		$('#pdf-firma .one').val(loadDataObj['firma_1']);
	}

	if(loadDataObj && loadDataObj['firma_2'] != '') {
		$('#pdf-firma .two').val(loadDataObj['firma_2']);
	}

	if(loadDataObj && loadDataObj['bemerkung_1'] != '') {
		$('#pdf-bemerkung .one').val(loadDataObj['bemerkung_1']);
	}

	if(loadDataObj && loadDataObj['bemerkung_2'] != '') {
		$('#pdf-bemerkung .two').val(loadDataObj['bemerkung_2']);
	}

	if(loadDataObj && loadDataObj['bearbeiter'] != '') {
		$('#pdf-bearbeiter input').val(loadDataObj['bearbeiter']);
	}
}

function loadData(id,hash) {
	
	var json = null;		
	
	if(id != null && hash != null && id != '' && hash != '') {
		$.ajax({
			url: getdataLink,
			type: 'POST',
			data: {getData: true, id: id, hash: hash},
		}).done(function(data_load) {
			var data = JSON.parse(data_load);
			if(data != 'no data') {				
				loadAllParts(data);
			} else {
				getDialog('Error','Es trat ein Fehler beim laden auf.');
				loadAllParts(null);
			}
		}).fail(function() {
			console.log('Fehler');
			return false;
		});
	} else {
		loadAllParts(null);
	}
}

function checkLoad() {
	var hash = getParameterFromURL("unique");
	var id = getParameterFromURL("pageID");
	
	loadData(id, hash);	
}

function getParameterFromURL(param) {
	// ?loadData=abcdefg or null

	var res = null;
	
	try{
		var qs = decodeURIComponent(window.location.search.substring(1));//get everything after then '?' in URI
		var ar = qs.split('&');
		$.each(ar, function(a, b){
			var kv = b.split('=');
			if(param === kv[0]){
				res = kv[1];
				return false;//break loop
			}
		});
	} catch(e) {}
	
	return res;
}

function clickSubmitButtons() {
	$('#generate_email').click(function() {		
	
		var forms = $("#sendFormActionSubmit").serializeArray();
		forms.push({name: "tx_novadisc_selector[novadisc][pdfmail]", value: true});
	
		if($('#pdf-bearbeiter .email input').val() != '') {
			
			$.ajax({
				type: "POST",
				url: sendformLink,
				data: forms, // serializes the form's elements.
				success: function(data)
				{
					if(data == 1) {
						getDialog('Ok','Die E-Mail mit dem PDF wurde erfolgreich versendet.');
						$('#pdf-bearbeiter .email input').val("");
					} else {
						getDialog('Error','Es trat ein Fehler auf. Die E-Mail wurde nicht versendet.');
					}
						
				}
			});
		} else {
			getDialog('Error','Es wurde keine E-Mail Adresse ausgwählt.');
		}
	});
	
}

function p_dSigmaBetrieb() {
	
	var dSchrFvVorh = parseFloatIn($('#auslegung_schraubenkraft .addValue').attr('data-val'));
	
	var innendurchmesser = parseFloatIn(showValueFormat('in','mm',$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen')));
	
	if(isImperial == 'true') {		
		var aussendurchmesser = parseFloatIn(showValueFormat('in2','mm2',$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen-ring')));
	} else {
		var aussendurchmesser = parseFloatIn(showValueFormat('in','mm',$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen-ring')));
	}

	var iAnzSchr = parseFloatIn($('#auslegung_schrauben_anzahl').val());
	var dBetrDruck = parseFloatIn(showValueFormat('psi','bar',$('#auslegung_auslegung_flaechenpr_betriebsdruck').val()));
	var p_dSigmaBetrieb = 0;
	var dIFlaeche = 0;
	
	// Probleme  = verschieben dDFlaeche nach *
	var dDFlaeche = parseFloatIn(showValueFormat('in2','mm2',$('#auslegung_df_verpresste_flaeche').val()));
	
	var ungenormt = $('#auslegung_df_flansch_nach select').val();
	var form = $("input[name='tx_novadisc_selector[novadisc][auslegung_calculate_area_nav][]']:checked").val();

	/*
	console.log('-------------------');
	console.log('dSchrFvVorh ' + dSchrFvVorh);
	console.log('innendurchmesser ' + innendurchmesser);
	console.log('aussendurchmesser ' + aussendurchmesser);
	console.log('iAnzSchr ' + iAnzSchr);
	console.log('dBetrDruck ' + dBetrDruck);
	console.log('dDFlaeche ' + dDFlaeche);
	console.log('-------------------');*/

	if(isNaN(dSchrFvVorh) == false && dSchrFvVorh != 0 && dSchrFvVorh !== '' && isNaN(iAnzSchr) == false && isNaN(dBetrDruck) == false && isNaN(dDFlaeche) == false) {
		if(ungenormt == 72 && form == 3 && isNaN(aussendurchmesser) == false) {

			var stegbreite_dichtung = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_ring_durchmesser-p3 input').val()));
						
			dDFlaeche = (aussendurchmesser + 2 * stegbreite_dichtung) / 2 * (innendurchmesser + 2 * stegbreite_dichtung) / 2 * Math.PI - (aussendurchmesser / 2) * (innendurchmesser / 2) * Math.PI;

			dIFlaeche = ((innendurchmesser/2) * (aussendurchmesser/2)) * Math.PI;

			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) + (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;

			
			if(isImperial == 'false') {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,1));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,1));				
			} else {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,0));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,0));		
			}

			$('#eingeschlosse-flaeche-diflaeche').css('display','block');
		} else if(ungenormt == 72 && form == 4 && isNaN(aussendurchmesser) == false) {
		
			dIFlaeche = aussendurchmesser;
			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) - (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;

			$('#eingeschlosse-flaeche-diflaeche').css('display','none');
		} else if(ungenormt == 72 && form == 2) { 
			
			var inndendurchmesser_w = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_ring_innen-width-p2 input').val()));
			var inndendurchmesser_h = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_ring_innen-height-p2 input').val()));
						
			dIFlaeche = inndendurchmesser_w * inndendurchmesser_h;
			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) - (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;

			
			if(isImperial == 'false') {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,1));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,1));				
			} else {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,0));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,0));		
			}

			$('#eingeschlosse-flaeche-diflaeche').css('display','block');
		} else if(ungenormt == 72 && form == 5) { // Kreis optimiert
			var a = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_lochkreisdurchmesser-p5 input').val()));
			var dL = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_schraubenlochdurchmesser-p5 input').val()));
			var sD = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_stegbreitezwischen-p5 input').val()));
			var sA = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_stegbreiteauge-p5 input').val()));	
			var aS = iAnzSchr;

			var r = 0.5 * dL + sA;
			var h = 0.5 * sD;
			var s = Math.sqrt(Math.pow(r,2) - Math.pow(h,2)) * 2;
			var alpha = Math.acos(h / r) / (Math.PI / 180);

			var aka = (Math.PI * Math.pow(r, 2) * alpha) / 180;

			var aamb = 0.5 * s * h;

			var aks = aka - aamb;

			var adr =
			(Math.PI / 4) * Math.pow(a + sD, 2) - (Math.PI / 4) * Math.pow(a - sD, 2);

			var ad = adr + 2 * aS * aks - (aS * Math.pow(dL, 2) * Math.PI) / 4;

			var ari = Math.PI / 4 * Math.pow((a - sD), 2);

			var ai = ari - aS * aks;

			/*
			console.log('-------------------');
			console.log('a: ' + a);
			console.log('dL: ' + dL);
			console.log('sD: ' + sD);
			console.log('sA: ' + sA);
			console.log('aS: ' + aS);
			console.log('r: ' + r);
			console.log('h: ' + h);
			console.log('s: ' + s);
			console.log('alpha: ' + alpha);
			console.log('aka: ' + aka);
			console.log('aamb: ' + aamb);	
			console.log('aks: ' + aks);	
			console.log('adr: ' + adr);	
			console.log('ad: ' + ad);
			console.log('ari: ' + ari);
			console.log('ai: ' + ai);
			console.log('-------------------');*/

			dIFlaeche = ai;
			dDFlaeche = ad;

			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) - (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;	

			
			if(isImperial == 'false') {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,1));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,1));				
			} else {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,0));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,0));		
			}

			$('#eingeschlosse-flaeche-diflaeche').css('display','block');


		} else if(ungenormt == 72 && form == 6) { // Rechteck optimiert}
			var a = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_schraubenabstand_kurz-p6 input').val()));
			var b = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_schraubenabstand_lang-p6 input').val()));
			var dL = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_durchmesser_schraubenloch-p6 input').val()));
			var sD = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_stegbreitezwischen-p6 input').val()));
			var sA = parseFloatIn(showValueFormat('in','mm',$('#auslegung_calculate_area_stegbreiteauge-p6 input').val()));
			var aS = iAnzSchr;

			var r = 0.5 * dL + sA;
			var h = 0.5 * sD;
			var s = Math.sqrt(Math.pow(r,2) - Math.pow(h,2)) * 2;
			var alpha = Math.acos(h / r) / (Math.PI / 180);

			var aka = (Math.PI * Math.pow(r, 2) * alpha) / 180;

			var aamb = 0.5 * s * h;

			var aks = aka - aamb;

			var ard = (a + sD) * (b + sD) - (a - sD) * (b - sD);

			var ad = ard + 2 * aS * aks - (aS * Math.pow(dL, 2) * Math.PI) / 4;

			var ari = (a - sD) * (b - sD);

			var ai = ari - aS * aks;

			/*
			console.log('-------------------');
			console.log('a: ' + a);
			console.log('b: ' + b);
			console.log('dL: ' + dL);
			console.log('sD: ' + sD);
			console.log('sA: ' + sA);
			console.log('aS: ' + aS);
			console.log('r: ' + r);
			console.log('h: ' + h);
			console.log('s: ' + s);
			console.log('alpha: ' + alpha);
			console.log('aka: ' + aka);
			console.log('aamb: ' + aamb);	
			console.log('aks: ' + aks);	
			console.log('ard: ' + ard);	
			console.log('ad: ' + ad);
			console.log('ari: ' + ari);
			console.log('ai: ' + ai);
			console.log('-------------------');*/

			dIFlaeche = ai;
			dDFlaeche = ad;

			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) - (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;	

			
			if(isImperial == 'false') {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,1));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,1));				
			} else {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,0));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,0));		
			}

			$('#eingeschlosse-flaeche-diflaeche').css('display','block');

		} else {
			dIFlaeche = Math.pow((innendurchmesser/2),2) * Math.PI;
			p_dSigmaBetrieb = ((dSchrFvVorh * iAnzSchr) - (dBetrDruck / 10 * dIFlaeche)) / dDFlaeche;		

			if(isImperial == 'false') {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,1));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,1));				
			} else {
				$('#eingeschlosse-flaeche-diflaeche .addValue').text(parseFloatOut(dIFlaeche,0));
				$('#eingeschlosse-flaeche-diflaeche .hide-field').val(parseFloatOut(dIFlaeche,0));		
			}
			
			$('#eingeschlosse-flaeche-diflaeche').css('display','block');
		}
		
		p_dSigmaBetrieb = parseFloatIn(p_dSigmaBetrieb,2);

		if(p_dSigmaBetrieb < 0) {
			p_dSigmaBetrieb = 0;
			$('#betr-druck').text('0.00 ' + getUnit('nmm2'));
			$('#betr-druck-val').val('0.00 ' + getUnit('nmm2'));
		} else  {
			if(isImperial == 'false') {
				$('#betr-druck').text(parseFloatOut(showValueFormat('Nmm2','psi',p_dSigmaBetrieb)) + ' '  + getUnit('nmm2'));
			} else{
				$('#betr-druck').text(parseFloatOut(showValueFormat('Nmm2','psi',p_dSigmaBetrieb),0) + ' '  + getUnit('nmm2'));
			}			
			$('#betr-druck-val').val(parseFloatOut(showValueFormat('Nmm2','psi',p_dSigmaBetrieb),2) + ' ' + getUnit('nmm2'));
		}
		
		$('#betr-druck').attr('data-value', p_dSigmaBetrieb);
	}
}


/*
'
'Gibt den *interpolierten* Druck gemäß Übergabe-Stützwerten zurück.
'
'Gesuchter Temperaturwert:                      iTemp
'
'Unterer Stützpunkt für Temperatur:             iTemp_1
'Oberer Stützpunkt für Temperatur:              iTemp_2
'
'Wert für Druck aus der Tabelle für iTemp_1:    siDruck_1
'Wert für Druck aus der Tabelle für iTemp_2:    siDruck_2
*/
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
	  lines: 13 // The number of lines to draw
	, length: 28 // The length of each line
	, width: 14 // The line thickness
	, radius: 42 // The radius of the inner circle
	, scale: 1 // Scales overall size of the spinner
	, corners: 1 // Corner roundness (0..1)
	, color: '#fff' // #rgb or #rrggbb or array of colors
	, opacity: 0.25 // Opacity of the lines
	, rotate: 0 // The rotation offset
	, direction: 1 // 1: clockwise, -1: counterclockwise
	, speed: 1 // Rounds per second
	, trail: 60 // Afterglow percentage
	, fps: 20 // Frames per second when using setTimeout() as a fallback for CSS
	, zIndex: 2e9 // The z-index (defaults to 2000000000)
	, className: 'spinner' // The CSS class to assign to the spinner
	, top: '50%' // Top position relative to parent
	, left: '50%' // Left position relative to parent
	, shadow: false // Whether to render a shadow
	, hwaccel: false // Whether to use hardware acceleration
	, position: 'absolute' // Element positioning
	}
	var target = document.getElementById('content')
	var spinner = new Spinner(opts).spin(target);	
}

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

function parseFloatIn(value,fixed) {
	if(value && value != null) {
		
		var nr = value.toString().replace(',','.');
		
		
		if(!isNaN(fixed)) {
			return parseFloat(nr).toFixed(fixed);
		} else {
			return parseFloat(nr);
		}
		
	}	
}

function parseFloatOut(value,fixed) {
	if(value && value != null) {
		
		if(!isNaN(fixed)) {
			if($('#navigation-language li.active a').attr('data-lang') == 'en' || isImperial != 'false') {
				var nr = parseFloat(value).toFixed(fixed).toString().replace(',','.');
			} else {
				var nr = parseFloat(value).toFixed(fixed).toString().replace('.',',');
			}					
		} else {
			if($('#navigation-language li.active a').attr('data-lang') == 'en' || isImperial != 'false') {
				var nr = value.toString().replace(',','.');
			} else {
				var nr = value.toString().replace('.',',');
			}					
		}
		
		return nr;
	}	
}

function checkUngenormtGrößeAnzahlSchrauben() {
	$('#auslegung_schrauben_anzahl').keyup(function() {
		activeCalcButton();
	});
	$('#auslegung-schrauben-select').change(function() {
		activeCalcButton();
	});
}

function createCookie(name,value,days) {
	var expires = "";
	if (days) {
		var date = new Date();
		date.setTime(date.getTime() + (days*24*60*60*1000));
		expires = "; expires=" + date.toUTCString();
	}
	document.cookie = name + "=" + value + expires + "; path=/";
}

function getRealStreckgrenzausnutzung(dd2,dd0,dSchrSteigg,dReibbeiwert_G,dA0,iWerkstStreckgr) {
	
	var fleachenpressung = parseFloatIn($('#auslegung_auslegung_flaechenpressung_bei_montage').val());
	var betriebsdruck = parseFloatIn($('#betr-druck').attr('data-value'));
	var verpresste_flaeche = parseFloatIn($('#auslegung_df_verpresste_flaeche').val());
	var schraubenkraft = parseFloatIn($('#auslegung_schraubenkraft .addValue').attr('data-val'));
	var anzahlSchrauben = parseFloatIn($('#auslegung_schrauben_anzahl').val());

	if(isImperial == 'true') {
		fleachenpressung = showValueFormat('psi','Nmm2',fleachenpressung);
		verpresste_flaeche = showValueFormat('in2','mm2',verpresste_flaeche);
	}	

	if(isNaN(fleachenpressung) == false && isNaN(betriebsdruck) == false && isNaN(verpresste_flaeche) == false) {
		var diff = fleachenpressung - betriebsdruck;
		var zkraft = diff * verpresste_flaeche;
		
		if(isNaN(schraubenkraft) == false && isNaN(anzahlSchrauben) == false) {
			
			var aussendurchmesser = parseFloatIn($('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen-ring'));
			var ungenormt = $('#auslegung_df_flansch_nach select').val();
			var form = $("input[name='tx_novadisc_selector[novadisc][auslegung_calculate_area_nav][]']:checked").val();
	
			//if(ungenormt == 72 && form == 3 && isNaN(aussendurchmesser) == false) {
				var dSchrKraftZul = (schraubenkraft * anzahlSchrauben) + zkraft;
								
			//} else {
				//var dSchrKraftZul = (schraubenkraft) - zkraft;
			//}
			
			

			if(isNaN(dd2) == false && isNaN(dd0) == false && isNaN(dSchrSteigg) == false && isNaN(dReibbeiwert_G) == false && isNaN(dA0) == false && isNaN(iWerkstStreckgr) == false) {
				var dRp02_proz = 100.0 * (dSchrKraftZul * (Math.sqrt(1 + 3 * Math.pow((1.5 * (dd2 / dd0) * (dSchrSteigg / (Math.PI * dd2) + 1.155 * dReibbeiwert_G)),2)))) / (dA0 * iWerkstStreckgr);
				var ergebnis = dRp02_proz / anzahlSchrauben;

				return ergebnis;
			}
		}
	}	
}

function clickUngenormtComplex() {
	$('#calculate-area-nav-p4').click(function() {
		//$('#auslegung_verpresste_dichtungsbreite input:first').val('');
		deactivateCalcButton();
	});
}

function resetUngenormt() {
	$('#auslegung_df_verpresste_flaeche').val('');
	$('#auslegung_verpresste_dichtungsbreite input:first').val('');
	$('#auslegung_verpresste_dichtungsbreite .addValue').text('');
	$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-innen','');
	$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-aussen','');
	$('#auslegung_verpresste_dichtungsbreite .addValue').attr('data-zusatz','');
	$('#auslegung_df_verpresste_dichtungsbreite_hidden').val('');
	$('#auslegung_breiten_dicken_verhaeltnis').addClass('inactive');

	var pressVal = $('#auslegung_moeglicher_pressungsbereich .addValue').attr('data-min');

	if(isImperial == 'false') {
		
		$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',pressVal),2) + ' ' + getUnit('nmm2') + ' ' + getTranslation('bis') + ' ?');		
		$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',pressVal),2) + ' ' + getUnit('nmm2') + ' ' + getTranslation('bis') + ' ?');			
	} else {
		$('#auslegung_moeglicher_pressungsbereich .addValue').text(parseFloatOut(showValueFormat('Nmm2','psi',pressVal),0) + ' ' + getUnit('nmm2') + ' ' + getTranslation('bis') + ' ?');		
		$('#auslegung_moeglicher_pressungsbereich input').val(parseFloatOut(showValueFormat('Nmm2','psi',pressVal),0) + ' ' + getUnit('nmm2') + ' ' + getTranslation('bis') + ' ?');			
	}
}

$(document).ready(function() {	
	
	$(document).on("keypress", "form", function(event) { 
		return event.keyCode != 13;
	});

	if(countryAndLanguageLink && countryAndLanguageLink != '') {
		spinner();
		checkLoad();
		clickUngenormtComplex();
	} else {
		console.log('Fehler');
	}
});

$(document).ajaxStop(function () {
	$('.spinner').remove();
	$('#spinner-container').remove();
});


// imperial function 
function showStreckgrenzeFormat(toHtml,toVal,newVal) {
	$('#auslegung_streckgrenze .addValue').attr('data-srwstreckgrenze',newVal);

	if(isImperial == 'false') {
		$(toHtml).html(newVal + ' ' + getUnit('nmm2'));
		$(toVal).val(newVal + ' ' + getUnit('nmm2'));
	} else {
		var dataRpToPSI = 0;

		if(isNaN(parseFloatIn(newVal)) == false) {
			dataRpToPSI = parseFloatIn(newVal) * 145.0377;
		}

		if(dataRpToPSI > 0) {
			$(toHtml).html(newVal + ' N/mm² / ' + parseFloatOut(dataRpToPSI/1000,1) + ' ksi');
			$(toVal).val(newVal + ' N/mm² / ' + parseFloatOut(dataRpToPSI/1000,1) + ' ksi');
		} else {
			$(toHtml).html(newVal + ' ' + getUnit('nmm2'));
			$(toVal).val(newVal + ' ' + getUnit('nmm2'));
		}
	}
}

function showValueFormat(from, to, getVal) {
	if(isImperial == 'false') {
		return getVal;
	} else {
		var dataVal = 0;

		if(isNaN(parseFloatIn(getVal)) == false) {
			dataVal = parseFloatIn(getVal);
		}

		switch(from) {
			case 'mm':
				switch(to) {
					case 'in':
						return dataVal * 0.03937;
				}
				break;
			case 'in':
				switch(to) {
					case 'mm':
						return dataVal / 0.03937;
				}
				break;
			case 'mm2':
				switch(to) {
					case 'in2':
						return dataVal * 0.001550003;
				}
				break;
			case 'Nm':
				switch(to) {
					case 'lbfft':
						return dataVal * 0.737561;
				}
				break;
			case 'Nmm2':
				switch(to) {
					case 'psi':
						return dataVal * 145.0377;
				}
				break;
			case 'kn':
				switch(to) {
					case 'lbf':
						return (dataVal / 4.448222)*1000;
				}
				break;
			case 'in2':
				switch(to) {
					case 'mm2':
						return dataVal * 645.16;
				}
				break;
			case 'lbfft':
				switch(to) {
					case 'Nm':
						return dataVal / 0.737561;
				}
				break;
			case 'psi':
				switch(to) {
					case 'Nmm2':
						return dataVal / 145.0377;
					case 'bar':
						return dataVal * 0.06894757;
				}
				break;			
			case 'bar':
				switch(to) {
					case 'psi':
						return dataVal * 14.50377;
				}
				break;
			default: 
				return getVal;
		}
	}
}