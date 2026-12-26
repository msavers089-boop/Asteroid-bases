// Asteroid bases 1.83 - Mindustry v8
// Gier + Notva: cloned vanilla Erekir tech tree, Bastion core.
// Verilus: cloned vanilla Serpulo tech tree, Nucleus ("Atom") core.
// No new blocks, items, liquids or units are created.

var TechTreeClass = Packages.mindustry.content.TechTree;

function copyTechNode(source, parent, planet){
    var node = new TechTreeClass.TechNode(parent, source.content, source.requirements);

    // Preserve the vanilla node's visual and research settings.
    node.name = source.name;
    node.requiresUnlock = source.requiresUnlock;
    node.icon = source.icon;
    node.planet = planet;
    node.researchCostMultipliers = source.researchCostMultipliers;

    // The constructor adds automatic dependency objectives.
    // Replace them with the exact objectives from the original vanilla node.
    node.objectives.clear();
    node.objectives.addAll(source.objectives);

    // Make every researched content item and its requirements visible on this asteroid.
    node.content.shownPlanets.add(planet);

    for(var i = 0; i < node.requirements.length; i++){
        var item = node.requirements[i].item;
        if(item != null) item.shownPlanets.add(planet);
    }

    node.content.getDependencies(dependency => {
        if(dependency != null && dependency.shownPlanets != null){
            dependency.shownPlanets.add(planet);
        }
    });

    // Copy the complete tree, preserving the vanilla branch structure.
    source.children.each(child => copyTechNode(child, node, planet));

    return node;
}

function installTechTree(asteroid, sourcePlanet){
    if(sourcePlanet.techTree == null){
        Log.err("[Asteroid bases] Missing source tech tree: " + sourcePlanet.name);
        return;
    }

    // Create a separate tree structure for this asteroid.
    // The nodes still use vanilla content; no new technologies are added.
    var copiedRoot = copyTechNode(sourcePlanet.techTree, null, asteroid);

    asteroid.techTree = copiedRoot;
    TechTreeClass.roots.add(copiedRoot);

    // Also register all dependencies (resources/materials) used by the tree.
    copiedRoot.each(node => {
        node.content.getDependencies(dependency => {
            if(dependency != null && dependency.shownPlanets != null){
                dependency.shownPlanets.add(asteroid);
            }
        });

        for(var i = 0; i < node.objectives.size; i++){
            var objective = node.objectives.get(i);
            if(objective.content != null && objective.content.shownPlanets != null){
                objective.content.shownPlanets.add(asteroid);
            }
        }
    });
}

function setupAsteroid(asteroid, sourcePlanet, startingCore){
    if(asteroid == null || sourcePlanet == null || startingCore == null){
        Log.err("[Asteroid bases] Could not configure asteroid: missing planet or core.");
        return;
    }

    asteroid.visible = true;
    asteroid.accessible = true;
    asteroid.alwaysUnlocked = true;
    asteroid.loadPlanetData = true;

    asteroid.defaultCore = startingCore;
    asteroid.unlockedOnLand.clear();
    asteroid.unlockedOnLand.add(startingCore);

    installTechTree(asteroid, sourcePlanet);

    Log.info("[Asteroid bases] Configured " + asteroid.name
        + " | tree: " + sourcePlanet.name
        + " | core: " + startingCore.name);
}

// Run after vanilla content and vanilla tech trees have loaded.
Events.on(ClientLoadEvent, e => {
    setupAsteroid(Planets.gier, Planets.erekir, Blocks.coreBastion);
    setupAsteroid(Planets.notva, Planets.erekir, Blocks.coreBastion);
    setupAsteroid(Planets.verilus, Planets.serpulo, Blocks.coreNucleus);
});
