/**
 * Before calling this code, set these variables
 * export_as: one of the options in the function arrays below.
 *      Set from the dropdowns on the deck page
 * export_object: an object
 * {
 *   deck_name: string,
 *   maindeck: [
 *     {
 *        count: number of this card in the deck
 *        stats: card object
 *     }
 *   ],
 *   sideboard: [
 *     {
 *        count: number of this card in the deck
 *        stats: card object
 *     }
 *   ]
 * }
 */

//TTS is so different it has to just be separate


let deck_text = "";

if (export_as == "export-cod") {
    deck_text += `<?xml version="1.0" encoding="UTF-8"?>\n<cockatrice_deck version="1">\n\t<deckname>${deck_name}</deckname>\n\t<zone name="main">\n`;

    // Add all of the maindeck cards
    for (const card of export_object.maindeck) {
        deck_text += `\t\t<card number="${card.count}" name="${card.stats.card_name}"/>\n`;
    }

    // Add all of the side-deck cards, but only if there are any
    if (export_object.sideboard.length > 0) {
        
        deck_text += `\t</zone>\n\t<zone name="side">\n`;
        
        for (const card of export_object.sideboard) {
            deck_text += `\t\t<card number="${card.count}" name="${card.stats.card_name}"/>\n`;
        }
    }

    deck_text += "\t</zone>\n</cockatrice_deck>";

} else if (export_as == "export-dek") {

    // Add all of the maindeck cards
    for (const card of export_object.maindeck) {
        deck_text += `${card.count} ${JSON.stringify(card.stats)}\n`;
    }

    // Add all of the side-deck cards, but only if there are any
    if (export_object.sideboard.length > 0) {
        
        deck_text += "sideboard\n";
        
        for (const card of export_object.sideboard) {
            deck_text += `${card.count} ${JSON.stringify(card.stats)}\n`;
        }
    }

} else if (export_as == "export-tts") {
    let tts_out = {"ObjectStates":[{"Name":"DeckCustom","ContainedObjects":[{"CardID":100,"Name":"Card","Nickname":"Forest","Transform":{"posX":0,"posY":0,"posZ":0,"rotX":0,"rotY":180,"rotZ":180,"scaleX":1,"scaleY":1,"scaleZ":1}},{"CardID":200,"Name":"Card","Nickname":"Plains","Transform":{"posX":0,"posY":0,"posZ":0,"rotX":0,"rotY":180,"rotZ":180,"scaleX":1,"scaleY":1,"scaleZ":1}}],"DeckIDs":[100,200],"CustomDeck":{"1":{"FaceURL":"https://gatherer-static.wizards.com/Cards/medium/05CD0015DEF109D14D41D1C1100E75468223DDA7F243D6F01D4B3C55EDFCB1FC.webp","BackURL":"https://i.imgur.com/cI9uGt2.jpeg","NumHeight":1,"NumWidth":1,"BackIsHidden":true},"2":{"FaceURL":"https://gatherer-static.wizards.com/Cards/medium/2E11E2D03EC9BAF28476B84D98E8F5E41C56848EAE45726DA05CA694B47A78E2.webp","BackURL":"https://i.imgur.com/cI9uGt2.jpeg","NumHeight":1,"NumWidth":1,"BackIsHidden":true}},"Transform":{"posX":0,"posY":1,"posZ":0,"rotX":0,"rotY":180,"rotZ":180,"scaleX":1,"scaleY":1,"scaleZ":1}}]}
    let deck = tts_out["ObjectStates"][0]
    let sideboard = structuredClone(deck)
    let card_template = deck["ContainedObjects"][0]

    
    let contained_objects_main = []
    let contained_objects_side = []
    let deck_ids_main = []
    let deck_ids_side = []
    let custom_deck = new Map()

    // Maps each unique image URL to its CustomDeck number.
    let image_to_custom_number = new Map()

    let missing_cards = []

    function addCard(card_name, image_url, contained_objects, deck_ids) {
        // Create CustomDeck entry for a new image
        let custom_number = 0;
        if( !image_to_custom_number.has(image_url)){

            custom_number = custom_deck.size + 1

            image_to_custom_number.set(image_url, custom_number);

            // Use the first CustomDeck entry from the tts_out base template
            // as the template for the image settings.
            first_custom_entry = deck["CustomDeck"][Object.keys(deck["CustomDeck"])[0]]

            let custom_entry = structuredClone(first_custom_entry)

            // The only thing that changes is the front image.
            custom_entry["FaceURL"] = image_url

            custom_deck.set(custom_number, custom_entry)

        } else {
            custom_number = image_to_custom_number.get(image_url)
        }

        /* ---------------------------------------------------------------
        # Tabletop Simulator CardID
        #
        # CustomDeck 1 -> CardID 100
        # CustomDeck 2 -> CardID 200
        # etc.
        # ---------------------------------------------------------------*/

        let card_id = custom_number * 100

        // Copy the sample card from output-format.json.
        let card_object = structuredClone(card_template)

        card_object["CardID"] = card_id
        card_object["Nickname"] = card_name

        contained_objects.push(card_object)
        deck_ids.push(card_id)
    }

    for (var card of export_object.maindeck) {
        for(let i = 0; i < card.count; i++) {
            let card_name = card.stats.card_name;
            if(card.stats.shape.includes("double faced")) {
                let image_url_front = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}_front.${card.stats.image_type}`
                addCard(card_name, image_url_front, contained_objects_main, deck_ids_main)
                let image_url_back = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}_back.${card.stats.image_type}`
                addCard(card.stats.card_name2, image_url_back, contained_objects_side, deck_ids_side)
            } else {
                let image_url = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}.${card.stats.image_type}`
                addCard(card_name, image_url, contained_objects_main, deck_ids_main)
            }
        }
    }

    for (var card of export_object.sideboard) {
        for(let i = 0; i < card.count; i++) {
            let card_name = card.stats.card_name;
            if(card.stats.shape.includes("double faced")) {
                let image_url_front = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}_front.${card.stats.image_type}`
                addCard(card_name, image_url_front, contained_objects_side, deck_ids_side)
                let image_url_back = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}_back.${card.stats.image_type}`
                addCard(card.stats.card_name2, image_url_back, contained_objects_side, deck_ids_side)
            } else {
                let image_url = `${window.location.host}/sets/${card.stats.set}-files/img/${card.stats.position}.${card.stats.image_type}`
                addCard(card_name, image_url, contained_objects_side, deck_ids_side)
            }
        }
    }

    
    /* ---------------------------------------------------------------
    # Replace generated sections of the template.
    # ---------------------------------------------------------------*/

    tts_out["ObjectStates"] = []

    if(contained_objects_main.length > 1) {
        deck["ContainedObjects"] = contained_objects_main
        deck["DeckIDs"] = deck_ids_main
        //the Map type is just *ignored* by JSON.stringify so we convert
        deck["CustomDeck"] = Object.fromEntries(custom_deck)
        deck["Nickname"] = "Deck"
        tts_out["ObjectStates"].push(deck)
    } else if (contained_objects_main.length == 1) {
        let singleCard = contained_objects_main[0]
        //the Map type is just *ignored* by JSON.stringify so we convert
        singleCard["CustomDeck"] = Object.fromEntries(custom_deck)
        tts_out["ObjectStates"].push(singleCard)
    }

    if(contained_objects_side.length > 1) {
        sideboard["ContainedObjects"] = contained_objects_side
        sideboard["DeckIDs"] = deck_ids_side
        //the Map type is just *ignored* by JSON.stringify so we convert
        sideboard["CustomDeck"] = Object.fromEntries(custom_deck)
        sideboard["Nickname"] = "Sideboard/Extras";
        sideboard["Transform"]["posX"] = 3.0;
        tts_out["ObjectStates"].push(sideboard)
    } else if(contained_objects_side.length == 1) {
        let singleCard = contained_objects_side[0]
        //the Map type is just *ignored* by JSON.stringify so we convert
        singleCard["CustomDeck"] = Object.fromEntries(custom_deck)
        singleCard["Transform"]["posX"] = 3.0;
        tts_out["ObjectStates"].push(singleCard)
    }

    deck_text = JSON.stringify(tts_out, null, 2)
} else {

    // Add all of the maindeck cards
    for (const card of export_object.maindeck) {
        deck_text += `${card.count} ${card.stats.card_name}\n`;
    }

    // Add all of the side-deck cards, but only if there are any
    if (export_object.sideboard.length > 0) {
        
        deck_text += "sideboard\n";
        
        for (const card of export_object.sideboard) {
            deck_text += `${card.count} ${card.stats.card_name}\n`;
        }
    }
}

// download or send to clipboard
if (export_as != "clipboard") {
    let downloadableLink = document.createElement('a');
    downloadableLink.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(deck_text));
    let export_type = export_as.split("-")[1];
    if(export_type == "tts") { export_type = "json"; }
    downloadableLink.download = deck_name + ("." + export_type);
    document.body.appendChild(downloadableLink);
    downloadableLink.click();
    document.body.removeChild(downloadableLink);
} else {
    navigator.clipboard.writeText(deck_text);
}
