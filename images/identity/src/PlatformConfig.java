package io.github.solidvs.identity;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.util.Iterator;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Reads the platform's configuration file (ADR-0007: one JSON object whose values are strings, at
 * /run/secrets/config) and prints it as shell assignments for the entry point to evaluate:
 * {@code export NAME='value'}, one per key, each value single-quoted.
 *
 * Keycloak reads its options from the environment only; this is the bridge. Values never appear in
 * arguments (visible to every user of the host in the process list) and are never logged: errors
 * name the key, never the value. Jackson comes from Keycloak's own libraries.
 */
public final class PlatformConfig {
    private static final Pattern NAME = Pattern.compile("[A-Za-z_][A-Za-z0-9_]*");

    private PlatformConfig() {}

    public static void main(String[] args) {
        if (args.length != 1) fail("usage: PlatformConfig <configuration file>");
        File file = new File(args[0]);
        if (!file.isFile()) fail("configuration file not found: " + args[0]);
        JsonNode root;
        try {
            root = new ObjectMapper().readTree(file);
        } catch (Exception e) {
            fail("configuration file is not valid JSON: " + args[0]);
            return;
        }
        if (root == null || !root.isObject()) fail("configuration file must hold one JSON object");
        StringBuilder out = new StringBuilder();
        for (Iterator<Map.Entry<String, JsonNode>> it = root.fields(); it.hasNext(); ) {
            Map.Entry<String, JsonNode> field = it.next();
            String name = field.getKey();
            JsonNode value = field.getValue();
            if (!NAME.matcher(name).matches()) fail("not a valid variable name: " + name);
            if (!value.isTextual()) fail("value of " + name + " is not a string");
            String text = value.textValue();
            if (text.indexOf('\0') >= 0) fail("value of " + name + " holds a NUL character");
            out.append("export ").append(name).append('=').append(quote(text)).append('\n');
        }
        System.out.print(out);
    }

    /** Single-quotes a value for a POSIX shell: every ' becomes '\''. Nothing inside is expanded. */
    static String quote(String value) {
        return "'" + value.replace("'", "'\\''") + "'";
    }

    private static void fail(String message) {
        System.err.println("identity: " + message);
        System.exit(64);
    }
}
