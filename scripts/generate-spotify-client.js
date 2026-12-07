import { mkdir, readFile, writeFile } from "fs/promises";

const openapi = JSON.parse(
  await readFile(new URL("../openapi.json", import.meta.url), "utf-8")
);

const targetDirectory = "src/lib/spotify/model";

async function generateSpotifyClient() {
  console.log("\nLaunched generate-spotify-client script");
  console.log('Generating Spotify client from OpenApi spec file...\n')
  await mkdir(targetDirectory, { recursive: true }); // Generate target directory

  const schemas = openapi.components.schemas;
  const typesToGenerate = Object.keys(schemas);

  for (const typeName of typesToGenerate) {
    const typeSchema = schemas[typeName];
    generateType(typeName, typeSchema);
  }
}

function generateType(typeName, typeSchema) {  
  console.log(`Generating type ${typeName}...`);

  const generatedCode = getGeneratedCode(typeName, typeSchema);

  writeFile(`${targetDirectory}/${typeName}.ts`, generatedCode);
}

function getGeneratedCode(typeName, typeSchema) {
  let imports = { value: "" };

  const generatedType = getGeneratedType(typeSchema, imports, "");

  return `${imports.value}\n\nexport type ${typeName} = ${generatedType};`;
}

function getGeneratedType(typeSchema, imports, tab) {
  const schemaType = typeSchema.type;
  
  if (typeSchema.$ref) {
    const imported_type = typeSchema.$ref.replaceAll("#/components/schemas/", "");
    const importStatement = `import { ${imported_type} } from "./${imported_type}";\n`;

    if (!imports.value.includes(importStatement)) {
      imports.value += importStatement;
    }

    return imported_type;
  }

  if (typeSchema.oneOf) {
    let union = ""
    for (const [name, value] of Object.entries(typeSchema.oneOf)) {
      let propertyType = getGeneratedType(value, imports, "") || "unknown";
      let modifier = (union.length > 0) ? " | " : "";
      union += `${modifier}${propertyType}`;
    }
    return `(${union})`;
  }

  if (typeSchema.allOf) {
    let intersection = ""
    for (const [name, value] of Object.entries(typeSchema.allOf)) {
      let propertyType = getGeneratedType(value, imports, "") || "unknown";
      let modifier = (intersection.length > 0) ? " & " : "";
      intersection += `${modifier}${propertyType}`;
    }

    return intersection;
  }

  

  // TO DO: Generate typescript code from schema
  switch (schemaType) {
    case "number": return "number";
    case "integer": return "number";
    case "string": {
      if (!typeSchema.enum) {
        return "string";
      }

      let union = ""
      for (const [name, value] of Object.entries(typeSchema.enum)) {
        let modifier = (union.length > 0) ? " | " : "";
        union += `${modifier}\"${value}\"`;
      }
      return `${union}`;  
    };
    case "boolean": return "boolean";
    case "array": {
      const itemType = getGeneratedType(typeSchema.items, imports, tab + "    ") || "unknown";
      return `${itemType}[]`;
    }
    case "object": {
      if (!typeSchema.properties) {
        return "";
      }

      let properties = "";

      for (const [name, value] of Object.entries(typeSchema.properties)) {
        let modifier = typeSchema.required?.includes(name) ? "" : "?";
        let propertyType = getGeneratedType(value, imports, tab + "    ") || "unknown";
        properties += `${tab}    ${name}${modifier}: ${propertyType};\n`;
      }

      return `{\n${properties}${tab}}`;
    }
    default:
      return "";
  }
}

generateSpotifyClient();