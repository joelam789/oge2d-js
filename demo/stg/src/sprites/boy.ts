export class SpriteBoy {
	prepareSpriteAsync(sprite, callback) {

        let spineConfig = sprite.components["spine"];

        //let app: PIXI.Application = sprite.game.components["display"].pixi;

        sprite.game.lib("image").loadImageByType(spineConfig.png, 1, (imgObj: PIXI.TextureSource) => {
            if (!imgObj) callback(null);
            sprite.game.lib("json").loadString(spineConfig.atlas, (atlasObj) => {
                if (!atlasObj) callback(null);
                sprite.game.lib("json").loadJson(spineConfig.json, (jsonObj) => {
                    if (!jsonObj) callback(null);

                    let rawSkeletonData = jsonObj; //your skeleton.json file here
                    let rawAtlasData = atlasObj; //your atlas file 

                    let spineAtlas = new spine.TextureAtlas(rawAtlasData);
                    for (let page of spineAtlas.pages) {
                        if (page.pma) imgObj.alphaMode = "premultiplied-alpha";
                        page.setTexture(spine.SpineTexture.from(imgObj));
                    }
        
                    let spineAtlasLoader = new spine.AtlasAttachmentLoader(spineAtlas);
                    let spineJsonParser = new spine.SkeletonJson(spineAtlasLoader);
        
                    //spineJsonParser.scale = 2.0;
        
                    let spineData = spineJsonParser.readSkeletonData(rawSkeletonData);
        
                    let spineSpr = new spine.Spine(spineData);
        
                    //spineSpr.position.set(300, 600);
                    //spineSpr.scale.set(0.3, 0.3);
        
                    if (spineData.findAnimation('walk')) {
                        spineSpr.state.setAnimation(0, 'walk', true);
                    }

                    callback(spineSpr);

                });
            
            });
        });
        
    }
    
}
