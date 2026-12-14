<?php

/**
 * Disable comments and pings on all posts.
 */
add_filter( 'comments_open', '__return_false', 20, 2 );
add_filter( 'pings_open', '__return_false', 20, 2 );

/**
 * Disable XMLRPC.
 */
add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'xmlrpc_methods', '__return_empty_array' );
if ( defined( 'XMLRPC_REQUEST' ) && XMLRPC_REQUEST ) {
	status_header( 403 );
	exit;
}

/**
 * Disable non-authenticated rest requests to certain endpoints.
 *
 * @param WP_Error|null|bool $errors The current authentication errors.
 *
 * @return WP_Error|null|bool
 */
add_filter(
	'rest_authentication_errors',
	function ( WP_Error|null|bool $errors ): WP_Error|null|bool {
		// If a previous authentication check was applied,
		// pass that result along without modification.
		if ( true === $errors || is_wp_error( $errors ) ) {
			return $errors;
		}

		$rest_route = $GLOBALS['wp']->query_vars['rest_route'];

		// Bail if rest_route isn't defined.
		if ( empty( $rest_route ) ) {
			return $errors;
		}

		// Define rest routes that require authentication.
		$rest_route_check = [
			'/wp/v2/comments',
			'/wp/v2/users',
		];

		$match_found = false;
		foreach ( $rest_route_check as $route ) {
			if ( str_contains( $rest_route, $route ) ) {
				$match_found = true;
				break;
			}
		}

		// Bail if it's not a rest route for auth checking.
		if ( ! $match_found ) {
			return $errors;
		}

		// Return an error if user is not logged in.
		if ( ! is_user_logged_in() ) {
			return new WP_Error(
				'rest_forbidden',
				__( 'Sorry, you are not allowed to do that.' ),
				[ 'status' => 401 ]
			);
		}

		return $errors;
	}
);
